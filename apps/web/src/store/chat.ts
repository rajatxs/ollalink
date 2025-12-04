import { create } from 'zustand';

export interface IChatStore {
    /** Currently selected model ID */
    selectedModelId: string;

    /** Initial prompt for the chat */
    initialPrompt: string;

    /** Set the selected model ID */
    selectModelId(modelId: string): void;

    /** Set the initial prompt */
    setInitialPrompt(prompt: string): void;
}

export const useChatStore = create<IChatStore>(function (set) {
    return {
        selectedModelId: '',
        initialPrompt: '',

        selectModelId(modelId) {
            set({ selectedModelId: modelId });
        },
        setInitialPrompt(prompt) {
            set({ initialPrompt: prompt });
        },
    };
});
