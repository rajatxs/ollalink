import { create } from 'zustand';
import config from '@/lib/config';
import storage from '@/lib/storage';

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
        selectedModelId: storage.getString('app:model_id', config.defaultModelId),
        initialPrompt: '',

        selectModelId(modelId) {
            storage.set('app:model_id', modelId);
            set({ selectedModelId: modelId });
        },
        setInitialPrompt(prompt) {
            set({ initialPrompt: prompt });
        },
    };
});
