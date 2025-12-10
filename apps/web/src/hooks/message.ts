import { useState, useEffect } from 'react';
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
    isNew?: boolean;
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
    // const [messages, setMessages] = useState<IMessage[]>(mockMessages as any);
    const [error, setError] = useState<string>('');
    const [isProcessing, setIsProcessing] = useState(false);
    const { data: chatHistory, isLoading: isChatHistoryLoading } = useMessagesByChatId(chatId, !isNewChat);

    async function sendMessage(model: string, prompt: string, newChatId: string = chatId) {
        let assistantMessageId = '';
        setIsProcessing(true);

        // Stream message
        streamMessage.mutate({
            chatId: newChatId,
            model,
            content: prompt,
            onChunk(chunk) {
                const chunkType = chunk.type || 'test';
                const data = chunk.data || {};

                if (chunkType === 'messages' && Array.isArray(data) && data.length > 0) {
                    const [userMessage, assistantMessage] = data;
                    assistantMessageId = assistantMessage.id as string;

                    setMessages(function (prev) {
                        if (prev.length > 0) {
                            return [...prev, userMessage, assistantMessage];
                        } else {
                            return [userMessage, assistantMessage];
                        }
                    });
                } else if (chunkType === 'response_chunk') {
                    const content = data.content || '';

                    setMessages((prev) => {
                        const updated = [...prev];
                        const lastIndex = updated.length - 1;
                        updated[lastIndex] = {
                            ...updated[lastIndex],
                            content: updated[lastIndex].content + content,
                        };
                        return updated;
                    });
                } else if (chunkType === 'response_complete' || chunkType === 'error') {
                    setIsProcessing(false);

                    // Update the assistant message with complete data
                    setMessages((prev) => {
                        const newState = prev.map((msg) => (msg.id === assistantMessageId ? data : msg));
                        queryClient.setQueryData([newChatId, 'messages'], newState);
                        return newState;
                    });

                    if (chunkType === 'error') {
                        console.error("Stream error:", data)
                    }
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
                body: JSON.stringify({ modelId: data.model, content: data.content, isNewChat: data.isNew }),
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
