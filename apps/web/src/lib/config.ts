export default {
    /** Returns remote server url */
    get serverUrl(): string {
        return window.location.origin;
    },

    /** Returns clerk publishable key */
    get clerkPublishableKey(): string {
        return import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || '';
    },
};
