import { useMutation } from '@tanstack/react-query';
import { axios } from '@/lib/axios';
import { useAuth } from '@clerk/clerk-react';
import type { IUser } from '@/types/user';

/** Syncs the user with the database */
export function useSyncUser() {
    const { getToken } = useAuth();

    return useMutation({
        async mutationFn() {
            const token = await getToken();

            if (typeof token === 'string' && token.length > 0) {
                const response = await axios(token).post<IUser>('/api/v1/user/sync');
                const user = response.data;
                return user;
            } else {
                throw new Error('No token found');
            }
        },
    });
}
