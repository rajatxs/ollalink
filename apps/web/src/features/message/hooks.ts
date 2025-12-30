import { useQuery } from '@tanstack/react-query';
import { axios } from '@/lib/axios';
import type { IMessage } from './types';

// import mockMessages from '@/data/messages_1';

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
