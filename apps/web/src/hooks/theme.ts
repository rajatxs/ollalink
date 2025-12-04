import { useEffect, useState } from 'react';

type ColorScheme = 'dark' | 'light';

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
