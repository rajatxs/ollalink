/**
 * Custom hooks and utilities for managing chat-related state and data fetching.
 * Provides functionality for retrieving chat information, handling message streams,
 * and managing chat metadata.
 * @author Rajat Sharma
 * @version 1.0.0
 */

import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { axios } from '@/lib/axios';
import config from '@/lib/config';
import { z } from 'zod';
import { v4 as uuid } from 'uuid';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useMessagesByChatId } from '@/features/message/hooks';
import type { IChat, IChatSubmitData, SharedChat, ChatReportResponse, ChatReportPayload } from '@/features/chat/types';
import type { IMessage } from '@/features/message/types';

// Message metadata schema (version 1)
const messageMetadataSchemaV1 = z.object({
    thinking: z.boolean().default(false),
    websearch: z.boolean().default(false),
    modelId: z.string().default(''),
    sources: z.array(z.object()).default([]),
    tokenCount: z.number().default(0),
    createdAt: z.string().default(function () {
        return new Date().toISOString();
    }),
});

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
        messageMetadataSchema: messageMetadataSchemaV1,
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
    async function handleSendMessage(data: IChatSubmitData) {
        try {
            if (refChatId.current.length === 0) {
                // Create a new chat
                const newChat = await createChat.mutateAsync({ prompt: data.text });

                if (newChat && newChat.id) {
                    refChatId.current = newChat.id;
                } else {
                    refChatId.current = '';
                }
            }

            await sendMessage({
                text: data.text,
                metadata: {
                    thinking: data.isThinking,
                    websearch: data.enableWebSearch,
                    modelId: data.modelId,
                    tokenCount: 0,
                    createdAt: new Date().toISOString(),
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
        id: chatId,
        messages: history,
        generateId() {
            return uuid();
        },
        messageMetadataSchema: messageMetadataSchemaV1,

        transport: new DefaultChatTransport({
            // only send the last message to the server:
            prepareSendMessagesRequest({ id, messages }) {
                const lastMessage = messages[messages.length - 1];
                pushNewMessage(lastMessage as IMessage);
                updateChatOrder();
                return {
                    api: `${config.serverUrl}/api/v1/chat/${id}/messages`,
                    body: { message: lastMessage },
                };
            },
        }),

        onFinish({ message }) {
            pushNewMessage(message);
        },
        onError() {
            toast.error('Unable to get chat response', { duration: 5000 });
        },
    });

    /** Updates the order of chats by stamping lastMessageAt to now and re-sorting by that field */
    function updateChatOrder() {
        queryClient.setQueryData(['chats'], function (old: IChat[] | undefined) {
            if (!Array.isArray(old)) return old;

            const now = new Date().toISOString();
            const updated = old.map(function (_chat) {
                return _chat.id === chatId ? { ..._chat, lastMessageAt: now } : _chat;
            });

            return updated.sort(function (a, b) {
                return new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime();
            });
        });
    }

    /** Pushes a new message to the chat history */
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
 * Pins or unpins a chat by ID
 * @param id The chat ID
 * @returns React Query mutation for pinning/unpinning a chat
 */
export function usePinChat(id: string) {
    const queryClient = useQueryClient();
    return useMutation({
        async mutationFn(data: { isPinned: boolean }) {
            const response = await axios().put<IChat>(`/api/v1/chat/${id}/pin`, { isPinned: data.isPinned });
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
