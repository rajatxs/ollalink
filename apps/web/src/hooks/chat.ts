import { useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { axios } from '@/lib/axios';
import config from '@/lib/config';
import { z } from 'zod';
import { v4 as uuid } from 'uuid';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useMessagesByChatId } from './message';
import type { IChat, SharedChat, ChatReportResponse, ChatReportPayload } from '@/types/chat';
import type { IMessage } from '@/features/message/types';

/** Payload for streaming a chat */
interface IStreamChatPayload {
    chatId: string;
    model: string;
    content: string;
    onChunk(chunk: Record<string, any>): void;
}

/**
 * Fetches a chat by ID
 * @param id The chat ID
 * @param enabled Whether the query should be enabled
 * @returns React Query hook for fetching chat info
 */
export function useChatInfo(id: string, enabled: boolean = true) {
    return useQuery({
        enabled,
        queryKey: ['chat', id],
        refetchInterval: 5000,
        retry: false,
        async queryFn() {
            const response = await axios().get<IChat>(`/api/v1/chat/${id}`);
            const chat = response.data;
            return chat;
        },
    });
}

/**
 * Fetches a shared chat by ID
 * @param id The shared chat ID
 * @returns React Query hook for fetching shared chat info
 */
export function useSharedChat(id: string) {
    return useQuery({
        queryKey: ['shared_chat', id],
        refetchInterval: 10000,
        retry: false,
        async queryFn() {
            const response = await axios().get<SharedChat>(`/api/v1/chat/public/${id}`);
            let chat = response.data;

            if (Array.isArray(chat.messages) && chat.messages.length > 0) {
                chat.messages = chat.messages.reverse();
            }

            return chat;
        },
    });
}

/**
 * Fetches a list of chats
 * @param limit Number of chats to fetch
 * @param page Page number for pagination
 * @returns React Query hook for fetching chats
 */
export function useChats(limit: number = 20, page: number = 1) {
    return useQuery({
        queryKey: ['chats'],
        refetchInterval: 5000,
        async queryFn() {
            const response = await axios().get<IChat[]>(`/api/v1/chat`, { params: { limit, page } });
            const chat = response.data;
            return chat;
        },
    });
}

/**
 * Searches for chats by text
 * @param search Search text
 * @param limit Number of chats to fetch
 * @param page Page number for pagination
 * @returns React Query hook for searching chats
 */
export function useChatSearch(search: string = '', limit: number = 20, page: number = 1) {
    return useQuery({
        queryKey: ['chats_search'],
        refetchInterval: false,
        refetchIntervalInBackground: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
        refetchOnWindowFocus: false,
        async queryFn() {
            const response = await axios().get<IChat[]>(`/api/v1/chat`, { params: { limit, page, search } });
            const chat = response.data;
            return chat;
        },
    });
}

/** Creates a new chat */
export function useCreateChat() {
    const queryClient = useQueryClient();
    return useMutation({
        async mutationFn(data: { prompt: string }) {
            const response = await axios().post<IChat>(`/api/v1/chat`, data);
            const chat = response.data;
            queryClient.setQueryData(['chat', chat.id], chat);
            return chat;
        },
    });
}

/**
 * Provides anonymous chat functionality using AI SDK
 * @returns Chat hooks including messages, status, and control functions
 */
export function useAnonymousChatActivity() {
    const createChat = useCreateChat();
    const refChatId = useRef<string>('');

    const { messages, sendMessage, status, stop } = useChat({
        messages: [],
        generateId() {
            return uuid();
        },
        messageMetadataSchema: z.object({
            modelId: z.string().default(''),
            tokenCount: z.number().default(0),
            createdAt: z.string().default(new Date().toISOString()),
        }),

        transport: new DefaultChatTransport({
            // only send the last message to the server:
            prepareSendMessagesRequest({ messages }) {
                const lastMessage = messages[messages.length - 1];
                return {
                    api: `${config.serverUrl}/api/v1/chat/${refChatId.current}/messages`,
                    body: { message: lastMessage },
                };
            },
        }),
    });

    /** Sends a message to the assistant */
    async function handleSendMessage(model: string, prompt: string) {
        try {
            if (refChatId.current.length === 0) {
                // Create a new chat
                const newChat = await createChat.mutateAsync({ prompt });

                if (newChat && newChat.id) {
                    refChatId.current = newChat.id;
                } else {
                    refChatId.current = '';
                }
            }

            await sendMessage({
                text: prompt,
                metadata: {
                    modelId: model,
                    tokenCount: 0,
                    createdAt: new Date(),
                },
            });
        } catch (error) {
            console.error(error);
        }
    }

    return {
        messages,
        status,
        sendMessage: handleSendMessage,
        stop,
    };
}

/**
 * Provides chat activity functionality for authenticated users
 * @param chatId The chat ID
 * @param isNewChat Whether this is a new chat
 * @returns Chat hooks including messages, status, and control functions
 */
export function useChatActivity(chatId: string, isNewChat: boolean = true) {
    const queryClient = useQueryClient();
    const { data: info, isLoading: isInfoLoading } = useChatInfo(chatId, true);
    const { data: history, isLoading: isHistoryLoading } = useMessagesByChatId(chatId, !isNewChat);

    const { messages, setMessages, sendMessage, status, stop } = useChat({
        messages: history,
        generateId() {
            return uuid();
        },
        messageMetadataSchema: z.object({
            modelId: z.string().default(''),
            tokenCount: z.number().default(0),
            createdAt: z.string().default(new Date().toISOString()),
        }),

        transport: new DefaultChatTransport({
            // only send the last message to the server:
            prepareSendMessagesRequest({ messages }) {
                const lastMessage = messages[messages.length - 1];
                pushNewMessage(lastMessage as IMessage);
                return {
                    api: `${config.serverUrl}/api/v1/chat/${chatId}/messages`,
                    body: { message: lastMessage },
                };
            },
        }),

        onFinish({ message }) {
            pushNewMessage(message);
        },
    });

    
    /**
     * Pushes a new message to the chat history
     * @param newMessage The new message to add
     */
    function pushNewMessage(newMessage: IMessage) {
        queryClient.setQueryData([chatId, 'messages'], function (old: IMessage[] | undefined) {
            return Array.isArray(old) ? [...old, newMessage] : old;
        });
    }

    /** Updates the message list when history changes */
    useEffect(
        function () {
            if (Array.isArray(history)) {
                setMessages(history);
            }
        },
        [history],
    );

    return {
        info,
        isLoading: isInfoLoading || isHistoryLoading,
        messages,
        status,
        sendMessage,
        stop,
    };
}

/**
 * Streams a chat by ID
 * @returns React Query mutation for streaming chat messages
 */
export function useStreamChat() {
    return useMutation({
        async mutationFn(data: IStreamChatPayload) {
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

/**
 * Updates a chat by ID
 * @param id The chat ID
 * @returns React Query mutation for updating a chat
 */
export function useUpdateChat(id: string) {
    const queryClient = useQueryClient();
    return useMutation({
        async mutationFn(data: { name: string }) {
            const response = await axios().put<IChat>(`/api/v1/chat/${id}`, { name: data.name });
            return response.data;
        },
        onSuccess(data) {
            queryClient.setQueryData(['chat', id], data);
            queryClient.setQueryData(['chats'], function (oldData: IChat[]) {
                if (!oldData) return;
                return oldData.map((chat) => (chat.id === id ? data : chat));
            });
        },
    });
}

/**
 * Reports a chat by ID
 * @param id The chat ID
 * @returns React Query mutation for reporting a chat
 */
export function useReportChat(id: string) {
    return useMutation({
        async mutationFn(data: ChatReportPayload) {
            const response = await axios().post<ChatReportResponse>(`/api/v1/user-report`, {
                section: 'chat',
                reason: data.reason,
                notes: data.notes,
                refId: id,
            });
            return response.data;
        },
    });
}

/**
 * Updates the scope (public/private) of a chat
 * @param id The chat ID
 * @returns React Query mutation for updating chat scope
 */
export function useUpdateChatScope(id: string) {
    const queryClient = useQueryClient();
    return useMutation({
        async mutationFn(data: { isPublic: boolean }) {
            const response = await axios().put<IChat>(`/api/v1/chat/${id}/scope`, { isPublic: data.isPublic });
            return response.data;
        },
        onSuccess(data) {
            queryClient.setQueryData(['chat', id], data);
            queryClient.setQueryData(['chats'], function (oldData: IChat[]) {
                if (!oldData) return;
                return oldData.map((chat) => (chat.id === id ? data : chat));
            });
        },
    });
}

/**
 * Deletes a chat by ID
 * @param id The chat ID
 * @returns React Query mutation for deleting a chat
 */
export function useDeleteChat(id: string) {
    const queryClient = useQueryClient();

    return useMutation({
        async mutationFn() {
            const response = await axios().delete(`/api/v1/chat/${id}`);
            return response.status === 200;
        },
        onSuccess() {
            queryClient.invalidateQueries({ queryKey: ['chat', id] });
            queryClient.setQueryData(['chats'], function (oldData: IChat[]) {
                if (oldData) {
                    return oldData.filter((chat) => chat.id !== id);
                }
            });
        },
    });
}
