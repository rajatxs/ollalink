import { useState, useEffect } from 'react';
import { v4 as uuid } from 'uuid';
import { useAuth } from '@clerk/clerk-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { axios } from '@/lib/axios';
import config from '@/lib/config';
import mockMessages from '@/data/messages_1';
import type { MessageStreamEvent, MessageStreamChunk } from '@/types/message';
import type { IMessage } from '@/features/message/types';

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
 * @param enabled - Whether the query should be enabled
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
    const [messages, setMessages] = useState<any[]>([]);
    // const [messages, setMessages] = useState<IMessage[]>(mockMessages as any);
    const [isProcessing, setIsProcessing] = useState(false);
    const { userId = '' } = useAuth();
    const { data: chatHistory, isLoading: isChatHistoryLoading } = useMessagesByChatId(chatId, !isNewChat);

    async function sendMessage(model: string, prompt: string, newChatId: string = chatId) {
        let tempUserMessageId = uuid();
        let tempAssistantMessageId = uuid();

        setIsProcessing(true);

        // Send user message and assistant placeholder message to the server
        setMessages(function (prev) {
            return [
                ...prev,
                {
                    id: tempUserMessageId,
                    type: 'text',
                    role: 'user',
                    status: 'done',
                    modelId: model,
                    userId: userId || '',
                    chatId: newChatId,
                    isDone: true,
                    content: prompt,
                    tokenCount: 0,
                    createdAt: new Date(),
                },
                {
                    id: tempAssistantMessageId,
                    type: 'text',
                    role: 'assistant',
                    status: 'pending',
                    modelId: model,
                    userId: userId || '',
                    chatId: newChatId,
                    isDone: false,
                    content: '',
                    tokenCount: 0,
                    createdAt: new Date(),
                },
            ];
        });

        // Stream message
        streamMessage.mutate({
            chatId: newChatId,
            model,
            content: prompt,
            onChunk(chunk) {
                const chunkType = (chunk.type as MessageStreamEvent) || 'test';
                const data = chunk.data || {};

                if (chunkType === 'messages') {
                    const [userMessage, assistantMessage] = data as IMessage[];

                    // Replace local user message with new data
                    setMessages(function (prev) {
                        return prev.map(function (msg) {
                            if (msg.id === tempUserMessageId) {
                                tempUserMessageId = userMessage.id;
                                return userMessage;
                            } else if (msg.id === tempAssistantMessageId) {
                                tempAssistantMessageId = assistantMessage.id;
                                return assistantMessage;
                            } else {
                                return msg;
                            }
                        });
                    });
                } else if (chunkType === 'chunk') {
                    const _chunk = data as MessageStreamChunk;

                    if (_chunk.messageId === tempAssistantMessageId) {
                        setMessages(function (previous) {
                            const updated = [...previous];
                            const lastIndex = updated.length - 1;
                            updated[lastIndex] = {
                                ...updated[lastIndex],
                                content: updated[lastIndex].content + _chunk.content,
                                status: _chunk.isDone ? 'done' : 'processing',
                                isDone: _chunk.isDone,
                            };

                            return updated;
                        });
                    }
                } else if (chunkType === 'complete' || chunkType === 'error') {
                    const assistantMessage = data as IMessage;

                    // Set processing to false
                    setIsProcessing(false);

                    // Update the assistant message with complete data
                    setMessages(function (previous) {
                        const newState = previous.map(function (msg) {
                            if (msg.id === tempAssistantMessageId) {
                                return assistantMessage;
                            } else {
                                return msg;
                            }
                        });

                        queryClient.setQueryData([newChatId, 'messages'], newState);
                        return newState;
                    });

                    if (chunkType === 'error') {
                        console.error('Stream error:', data);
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
        },
        [chatHistory],
    );

    return {
        messages,
        setMessages,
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
