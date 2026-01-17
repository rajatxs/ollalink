import { useState, useRef, useMemo } from 'react';
import { Lightbulb, Earth } from 'lucide-react';
import { useModels } from '@/features/global/hooks';
import { useChatStore } from '@/features/chat/store';
import { AssistantMessageAvatar } from '@/components/message-avatar';
import {
    PromptInput,
    PromptInputBody,
    PromptInputButton,
    type PromptInputMessage,
    PromptInputSelect,
    PromptInputSelectContent,
    PromptInputSelectItem,
    PromptInputSelectTrigger,
    PromptInputSelectValue,
    PromptInputSubmit,
    PromptInputTextarea,
    PromptInputFooter,
    PromptInputTools,
    PromptInputSpeechButton,
} from '@/components/ai-elements/prompt-input';
import type { ChatStatus } from 'ai';
import type { IChatSubmitData } from './types';

export type ChatInputProps = {
    status: ChatStatus;
    onSubmit(data: IChatSubmitData): void;
    onStop(): void;
};

export function ChatInput(props: ChatInputProps) {
    const chatStore = useChatStore();
    const { data: models, isLoading: isModelsLoading } = useModels();
    const [text, setText] = useState<string>('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    let modelItemView: React.ReactNode;
    let featureOptionView: React.ReactNode[] = [];

    const modelFeatures = useMemo(
        function () {
            if (chatStore.selectedModelId.length > 0 && Array.isArray(models)) {
                const _model = models.find((_model) => _model.id === chatStore.selectedModelId);
                return _model ? _model.features : [];
            } else {
                return [];
            }
        },
        [chatStore.selectedModelId, models],
    );

    if (Array.isArray(models) && models.length > 0) {
        modelItemView = models.map(function (model) {
            return (
                <PromptInputSelectItem key={model.id} value={model.id}>
                    <div className="flex flex-row items-center gap-2">
                        <AssistantMessageAvatar model={model.id} className="size-6 bg-transparent" />
                        <span>{model.name}</span>
                    </div>
                </PromptInputSelectItem>
            );
        });
    }

    function handleModelChange(modelId: string) {
        chatStore.selectModelId(modelId);
        chatStore.setReasoning(false);
        chatStore.setWebSearch(false);
    }

    function handleSubmit(message: PromptInputMessage) {
        if (props.status === 'streaming' && typeof props.onStop === 'function') {
            props.onStop();
            return;
        }

        if (message.text.length === 0) {
            return;
        }

        if (typeof props.onSubmit === 'function') {
            props.onSubmit({
                modelId: chatStore.selectedModelId,
                text: message.text,
                isThinking: chatStore.enableReasoning,
                enableWebSearch: chatStore.enableWebSearch,
            });
        }

        setText('');
    }

    if (modelFeatures.includes('thinking')) {
        featureOptionView.push(
            <PromptInputButton key={1} type="button" variant={chatStore.enableReasoning ? 'default' : 'outline'} onClick={chatStore.toggleReasoning}>
                <Lightbulb size={16} />
                <span className="hidden sm:inline">Reasoning</span>
            </PromptInputButton>,
        );
    }

    if (modelFeatures.includes('web_search')) {
        featureOptionView.push(
            <PromptInputButton key={2} type="button" variant={chatStore.enableWebSearch ? 'default' : 'outline'} onClick={chatStore.toggleWebSearch}>
                <Earth size={16} />
                <span className="hidden sm:inline">Web Search</span>
            </PromptInputButton>,
        );
    }

    return (
        <PromptInput onSubmit={handleSubmit}>
            <PromptInputBody enterKeyHint="send">
                <PromptInputTextarea id="chatPromptTextField" ref={textareaRef} value={text} onChange={(e) => setText(e.target.value)} />
            </PromptInputBody>

            <PromptInputFooter className="border-t bg-neutral-50 dark:bg-neutral-900">
                <PromptInputTools className="gap-2">
                    <PromptInputSelect value={chatStore.selectedModelId} onValueChange={handleModelChange}>
                        <PromptInputSelectTrigger className="bg-white">
                            <PromptInputSelectValue />
                        </PromptInputSelectTrigger>
                        <PromptInputSelectContent>{modelItemView}</PromptInputSelectContent>
                    </PromptInputSelect>

                    {featureOptionView}
                </PromptInputTools>

                <PromptInputTools className="gap-2">
                    <PromptInputSpeechButton textareaRef={textareaRef} onTranscriptionChange={setText} />
                    <PromptInputSubmit status={props.status} />
                </PromptInputTools>
            </PromptInputFooter>
        </PromptInput>
    );
}
