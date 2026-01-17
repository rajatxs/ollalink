import { create } from 'zustand';
import config from '@/lib/config';
import storage from '@/lib/storage';
import type { IChatSubmitData } from '@/features/chat/types';

export interface IChatStore {
    /** Current text in the chat input */
    text: string;

    /** Currently selected model ID */
    selectedModelId: string;

    /** Whether reasoning mode is enabled */
    enableReasoning: boolean;

    /** Whether web search is enabled */
    enableWebSearch: boolean;

    /** Initial chat submit data */
    initialChatSubmitData: IChatSubmitData | null;

    /** Set the text in the chat input */
    setText(text: string): void;

    /** Set the selected model ID */
    selectModelId(modelId: string): void;

    /** Toggle reasoning mode */
    toggleReasoning(): void;

    /**
     * Set reasoning mode enabled/disabled
     * @param enabled Whether reasoning mode should be enabled
     */
    setReasoning(enabled: boolean): void;

    /** Toggle web search */
    toggleWebSearch(): void;

    /**
     * Set web search enabled/disabled
     * @param enabled Whether web search should be enabled
     */
    setWebSearch(enabled: boolean): void;

    /** Set the initial chat submit data */
    setInitialChatSubmitData(data: IChatSubmitData | null): void;
}

export const useChatStore = create<IChatStore>(function (set) {
    return {
        text: '',
        selectedModelId: storage.getString('app:model_id', config.defaultModelId),
        enableReasoning: storage.getBoolean('app:reasoning'),
        enableWebSearch: storage.getBoolean('app:web_search'),
        initialChatSubmitData: null,

        setText(text) {
            set({ text });
        },

        selectModelId(modelId) {
            storage.set('app:model_id', modelId);
            set({ selectedModelId: modelId });
        },

        toggleReasoning() {
            set(function (state) {
                const newEnabled = !state.enableReasoning;
                storage.set('app:reasoning', newEnabled);
                return { enableReasoning: newEnabled };
            });
        },

        setReasoning(enabled: boolean) {
            storage.set('app:reasoning', enabled);
            set({ enableReasoning: enabled });
        },

        toggleWebSearch() {
            set(function (state) {
                const newEnabled = !state.enableWebSearch;
                storage.set('app:web_search', newEnabled);
                return { enableWebSearch: newEnabled };
            });
        },

        setWebSearch(enabled: boolean) {
            storage.set('app:web_search', enabled);
            set({ enableWebSearch: enabled });
        },

        setInitialChatSubmitData(data: IChatSubmitData | null) {
            set({ initialChatSubmitData: data });
        },
    };
});
