import { useQuery } from '@tanstack/react-query';
import { axios } from '@/lib/axios';
import type { IModel } from '@/types/model';

/** Fetches the list of models from the API */
export function useModels() {
    return useQuery({
        queryKey: ['models'],
        async queryFn() {
            const res = await axios().get('/api/v1/models');
            const data: IModel[] = res.data;

            return Array.isArray(data) ? data : [];
        },
    });
}
