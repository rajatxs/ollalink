import { useState, useEffect } from 'react';
import { v4 as uuid } from 'uuid';
import { useAuth } from '@clerk/clerk-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { axios } from '@/lib/axios';
import config from '@/lib/config';
import mockMessages from '@/data/messages';
import type { IMessage } from '@/types/message';

/** Payload for streaming a message */
export interface IStreamMessagePayload {
    chatId: string;
    model: string;
    content: string;
    onChunk(chunk: Record<string, any>): void;
}

/**
 * Fetches messages for a specific chat by ID
 * @param chatId - The ID of the chat
 * @returns A query object containing the messages
 */
export function useMessagesByChatId(chatId: string, enabled: boolean = true) {
    return useQuery({
        enabled,
        queryKey: [chatId, 'messages'],
        refetchInterval: false,
        refetchIntervalInBackground: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
        refetchOnWindowFocus: false,
        async queryFn() {
            const response = await axios().get<IMessage[]>(`/api/v1/chat/${chatId}/messages`, {
                params: {
                    limit: 20,
                    offset: 0,
                },
            });
            const messages = response.data;
            return messages.reverse();
        },
    });
}

/**
 * Streams messages for a specific chat by ID
 * @param chatId - The ID of the chat
 * @returns An object containing the streaming function
 */
export function useMessageActivity(chatId: string, isNewChat: boolean = false) {
    const streamMessage = useStreamMessage();
    const queryClient = useQueryClient();
    const [messages, setMessages] = useState<IMessage[]>([]);
    const [error, setError] = useState<string>('');
    // const [messages, setMessages] = useState<IMessage[]>(mockMessages as any);
    const [isProcessing, setIsProcessing] = useState(false);
    const { userId = '' } = useAuth();
    const { data: chatHistory, isLoading: isChatHistoryLoading } = useMessagesByChatId(chatId, !isNewChat);

    async function sendMessage(model: string, prompt: string) {
        const userMessageId = uuid();
        const assistantMessageId = uuid();

        setIsProcessing(true);

        // Send user message and assistant placeholder message to the server
        setMessages(function (prev) {
            return [
                ...prev,
                {
                    id: userMessageId,
                    type: 'text',
                    role: 'user',
                    modelId: model,
                    userId: userId || '',
                    chatId,
                    isDone: true,
                    content: prompt,
                    tokenCount: 0,
                    createdAt: new Date(),
                },
                {
                    id: assistantMessageId,
                    type: 'text',
                    role: 'assistant',
                    modelId: model,
                    userId: userId || '',
                    chatId,
                    isDone: false,
                    content: '',
                    tokenCount: 0,
                    createdAt: new Date(),
                },
            ];
        });

        // Stream message
        streamMessage.mutate({
            chatId,
            model,
            content: prompt,
            onChunk(chunk) {
                const chunkType = chunk.type || 'test';
                const data = chunk.data || {};

                if (chunkType === 'user_message') {
                    // Replace local user message with new data
                    setMessages(function (prev) {
                        return prev.map((msg) => (msg.id === userMessageId ? data : msg));
                    });
                } else if (chunkType === 'response_chunk') {
                    const content = data.content || '';

                    if (data.isDone) {
                        setMessages((prev) => {
                            const updated = [...prev];
                            const lastIndex = updated.length - 1;
                            updated[lastIndex] = {
                                ...updated[lastIndex],
                                isDone: true,
                            };
                            return updated;
                        });
                    } else {
                        setMessages((prev) => {
                            const updated = [...prev];
                            const lastIndex = updated.length - 1;
                            updated[lastIndex] = {
                                ...updated[lastIndex],
                                content: updated[lastIndex].content + content,
                            };
                            return updated;
                        });
                    }
                } else if (chunkType === 'response_complete') {
                    setIsProcessing(false);
                    // Update the assistant message with complete data
                    setMessages((prev) => {
                        const newState = prev.map((msg) => (msg.id === assistantMessageId ? data : msg));
                        queryClient.setQueryData([chatId, 'messages'], newState);
                        return newState;
                    });
                } else if (chunkType === 'error') {
                    setIsProcessing(false);

                    // TODO: Handle stream error event
                    console.error('Stream error', data);
                    setError(data.message || 'Something went wrong');
                }
            },
        });
    }

    // Sync remote chat history
    useEffect(
        function () {
            if (Array.isArray(chatHistory)) {
                setMessages(chatHistory);
            }

            if (error.length > 0) {
                setError('');
            }
        },
        [chatHistory],
    );

    return {
        messages,
        setMessages,
        error,
        isProcessing,
        sendMessage,
        isChatHistoryLoading,
    };
}

/** Streams a message by ID */
export function useStreamMessage() {
    return useMutation({
        async mutationFn(data: IStreamMessagePayload) {
            const url = `${config.serverUrl}/api/v1/chat/${data.chatId}/messages`;
            const res = await fetch(url, {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ modelId: data.model, content: data.content }),
            });

            if (res.body) {
                // Read the response body
                const reader = res.body.getReader();
                const decoder = new TextDecoder();
                let buffer = '';

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    // Append to buffer
                    buffer += decoder.decode(value, { stream: true });
                    const parts = buffer.split('\n\n');
                    buffer = parts.pop() || '';

                    // Process each chunk
                    for (const part of parts) {
                        if (!part.startsWith('data:')) continue;
                        const json = JSON.parse(part.replace('data:', '').trim());
                        data.onChunk(json); // push chunk to React state
                    }
                }
            }
        },
    });
}
