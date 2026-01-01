import { create } from 'zustand';
import config from '@/lib/config';
import storage from '@/lib/storage';
import type { IChatSubmitData } from '@/features/chat/types';

export interface IChatStore {
    /** Currently selected model ID */
    selectedModelId: string;

    /** Initial chat submit data */
    initialChatSubmitData: IChatSubmitData | null;

    /** Set the selected model ID */
    selectModelId(modelId: string): void;

    /** Set the initial chat submit data */
    setInitialChatSubmitData(data: IChatSubmitData | null): void;
}

export const useChatStore = create<IChatStore>(function (set) {
    return {
        selectedModelId: storage.getString('app:model_id', config.defaultModelId),
        initialChatSubmitData: null,

        selectModelId(modelId) {
            storage.set('app:model_id', modelId);
            set({ selectedModelId: modelId });
        },

        setInitialChatSubmitData(data: IChatSubmitData | null) {
            set({ initialChatSubmitData: data });
        },
    };
});
