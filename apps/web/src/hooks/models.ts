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

/** Fetches a single model from the API */
export function useModel(id: string) {
    return useQuery({
        queryKey: ['models', id],
        async queryFn() {
            const res = await axios().get(`/api/v1/models/${id}`);
            return res.data as IModel;
        },
    });
}
