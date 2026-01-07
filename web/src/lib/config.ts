export default {
    /** Returns remote server url */
    get serverUrl(): string {
        return window.location.origin;
    },

    /** Returns clerk publishable key */
    get clerkPublishableKey(): string {
        return import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || '';
    },

    /** Returns default model ID */
    get defaultModelId(): string {
        return import.meta.env.VITE_DEFAULT_MODEL_ID || 'llama3.2:3b';
    },
};
