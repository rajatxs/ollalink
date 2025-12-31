import { useState, useRef, useMemo, useEffect } from 'react';
import { Brain } from 'lucide-react';
import { useModels } from '@/features/global/hooks';
import { useChatStore } from '@/features/chat/store';
import { AssistantMessageAvatar } from '@/components/message-avatar';
import type { ChatStatus } from 'ai';
import type { IChatSubmitData } from './types';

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

export type ChatInputProps = {
    status: ChatStatus;
    onSubmit(data: IChatSubmitData): void;
    onStop(): void;
};

export function ChatInput(props: ChatInputProps) {
    const chatStore = useChatStore();
    const { data: models, isLoading: isModelsLoading } = useModels();
    const [text, setText] = useState<string>('');
    const [isThinking, setIsThinking] = useState<boolean>(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    let modelItemView: React.ReactNode;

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
                isThinking,
            });
        }

        setText('');
    }

    useEffect(
        function () {
            setIsThinking(false);
        },
        [chatStore.selectedModelId],
    );

    return (
        <PromptInput onSubmit={handleSubmit}>
            <PromptInputBody enterKeyHint="send">
                <PromptInputTextarea ref={textareaRef} value={text} onChange={(e) => setText(e.target.value)} />
            </PromptInputBody>

            <PromptInputFooter className="border-t bg-neutral-50 dark:bg-neutral-900">
                <PromptInputTools className="gap-2">
                    <PromptInputSelect value={chatStore.selectedModelId} onValueChange={chatStore.selectModelId}>
                        <PromptInputSelectTrigger className="bg-white">
                            <PromptInputSelectValue />
                        </PromptInputSelectTrigger>
                        <PromptInputSelectContent>{modelItemView}</PromptInputSelectContent>
                    </PromptInputSelect>

                    <PromptInputButton hidden={!modelFeatures.includes('thinking')} variant={isThinking ? 'default' : 'outline'} onClick={() => setIsThinking((prev) => !prev)}>
                        <Brain size={16} />
                        <span className="hidden sm:inline">Thinking</span>
                    </PromptInputButton>
                </PromptInputTools>

                <PromptInputTools className="gap-2">
                    <PromptInputSpeechButton textareaRef={textareaRef} onTranscriptionChange={setText} />
                    <PromptInputSubmit status={props.status} />
                </PromptInputTools>
            </PromptInputFooter>
        </PromptInput>
    );
}
