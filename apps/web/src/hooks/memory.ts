import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { axios } from '@/lib/axios';
import type { Memory, MemoryCreateParams, MemoryDeleteResponse } from '@/types/memory';

/** Hook to manage memory data fetching and caching */
export function useMemories() {
    return useQuery({
        queryKey: ['memories'],
        refetchInterval: 30000, // Refetch every 30 seconds
        refetchIntervalInBackground: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        retry: 1,
        retryDelay: 1000,
        async queryFn() {
            const res = await axios().get<Memory[]>('/api/v1/memory');
            const data: Memory[] = res.data;
            return Array.isArray(data) ? data : [];
        },
    });
}

/** Hook to add a new memory */
export function useAddMemory() {
    const queryClient = useQueryClient();
    return useMutation({
        async mutationFn(params: MemoryCreateParams) {
            const res = await axios().post<Memory>('/api/v1/memory', params);
            return res.data;
        },
        onSuccess(data) {
            // Update memory list immediately
            queryClient.setQueryData(['memories'], function (oldData: Memory[] | undefined) {
                return oldData ? [data, ...oldData] : [data];
            });
        },
    });
}

/** Hook to delete a memory */
export function useDeleteMemory() {
    const queryClient = useQueryClient();
    return useMutation({
        async mutationFn(id: string) {
            const res = await axios().delete<MemoryDeleteResponse>(`/api/v1/memory/${id}`);
            return res.data;
        },
        onSuccess(data) {
            // Update memory list immediately
            queryClient.setQueryData(['memories'], function (oldData: Memory[] | undefined) {
                return oldData ? oldData.filter((memory) => memory.id !== data.id) : [];
            });
        },
    });
}
