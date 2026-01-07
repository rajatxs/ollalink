export default {
    /** Returns a boolean value from localStorage */
    getBoolean(key: string): boolean {
        if (localStorage.hasOwnProperty(key)) {
            return Boolean(Number(localStorage.getItem(key)));
        } else {
            return false;
        }
    },

    /** Returns a string value from localStorage */
    getString(key: string, fallback: string = ''): string {
        if (localStorage.hasOwnProperty(key)) {
            return String(localStorage.getItem(key));
        } else {
            return fallback;
        }
    },

    /** Returns a number value from localStorage */
    getNumber(key: string): number {
        if (localStorage.hasOwnProperty(key)) {
            return Number(localStorage.getItem(key));
        } else {
            return NaN;
        }
    },

    /** Sets a value in localStorage */
    set(key: string, value: unknown): void {
        switch (typeof value) {
            case 'string':
                localStorage.setItem(key, value);
                break;
            case 'number':
                localStorage.setItem(key, Number(value).toString());
                break;
            case 'boolean':
                localStorage.setItem(key, Number(value).toString());
                break;
            default:
                localStorage.setItem(key, String(value));
                break;
        }
    },
};
