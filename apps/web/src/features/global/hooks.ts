import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { axios } from '@/lib/axios';
import type { IModel } from './types';

type ColorScheme = 'dark' | 'light';

const MOBILE_BREAKPOINT = 768;

export function useIsMobile() {
    const [isMobile, setIsMobile] = useState<boolean | undefined>(undefined);

    useEffect(function () {
        function onChange() {
            setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
        }

        const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
        mql.addEventListener('change', onChange);
        setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
        return function () {
            mql.removeEventListener('change', onChange);
        };
    }, []);

    return !!isMobile;
}

/**
 * Hook to get the system color scheme preference
 * @returns 'dark' or 'light' based on system preference
 */
export function useSystemScheme(): ColorScheme {
    if (typeof window === 'undefined') {
        return 'light';
    }

    function getScheme() {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    const [scheme, setScheme] = useState<ColorScheme>(getScheme);

    useEffect(function () {
        function handler() {
            setScheme(getScheme());
        }

        // Listen for system theme changes
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        mq.addEventListener('change', handler);

        return function () {
            mq.removeEventListener('change', handler);
        };
    }, []);

    return scheme;
}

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
