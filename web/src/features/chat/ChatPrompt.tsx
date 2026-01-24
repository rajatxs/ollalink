import { useRef, useMemo, useEffect } from 'react';
import { Lightbulb, Earth } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useModels } from '@/features/global/hooks';
import { useChatStore } from '@/features/chat/store';
import {
    PromptInput,
    PromptInputBody,
    PromptInputButton,
    type PromptInputMessage,
    PromptInputSubmit,
    PromptInputTextarea,
    PromptInputFooter,
    PromptInputTools,
    PromptInputSpeechButton,
} from '@/components/ai-elements/prompt-input';
import { ChatModelSelector } from './ChatModelSelector';

import type { ChatStatus } from 'ai';
import type { IChatSubmitData } from './types';

export type ChatInputProps = {
    status: ChatStatus;
    onSubmit(data: IChatSubmitData): void;
    onStop(): void;
};

export function ChatInput(props: ChatInputProps) {
    const chatStore = useChatStore();
    const { data: models = [] } = useModels();
    const textareaRef = useRef<HTMLTextAreaElement>(null);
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

        chatStore.setText('');
    }

    if (modelFeatures.includes('thinking')) {
        featureOptionView.push(
            <Tooltip>
                <TooltipTrigger className="flex flex-row w-fit items-center gap-2">
                    <PromptInputButton key={1} type="button" variant={chatStore.enableReasoning ? 'default' : 'outline'} onClick={chatStore.toggleReasoning}>
                        <Lightbulb size={16} />
                    </PromptInputButton>
                </TooltipTrigger>
                <TooltipContent>Reasoning</TooltipContent>
            </Tooltip>,
        );
    }

    if (modelFeatures.includes('web_search')) {
        featureOptionView.push(
            <Tooltip>
                <TooltipTrigger className="flex flex-row w-fit items-center gap-2">
                    <PromptInputButton key={2} type="button" variant={chatStore.enableWebSearch ? 'default' : 'outline'} onClick={chatStore.toggleWebSearch}>
                        <Earth size={16} />
                    </PromptInputButton>
                </TooltipTrigger>
                <TooltipContent>Web search</TooltipContent>
            </Tooltip>,
        );
    }

    useEffect(
        function () {
            chatStore.setReasoning(false);
            chatStore.setWebSearch(false);
        },
        [chatStore.selectedModelId],
    );

    return (
        <PromptInput onSubmit={handleSubmit}>
            <PromptInputBody enterKeyHint="send">
                <PromptInputTextarea id="chatPromptTextField" ref={textareaRef} value={chatStore.text} onChange={(e) => chatStore.setText(e.target.value)} />
            </PromptInputBody>

            <PromptInputFooter className="border-t bg-neutral-50 dark:bg-neutral-900">
                <PromptInputTools className="gap-2">
                    <ChatModelSelector />
                    {featureOptionView}
                </PromptInputTools>

                <PromptInputTools className="gap-2">
                    <PromptInputSpeechButton textareaRef={textareaRef} onTranscriptionChange={chatStore.setText} />
                    <PromptInputSubmit status={props.status} disabled={chatStore.selectedModelId.length === 0} />
                </PromptInputTools>
            </PromptInputFooter>
        </PromptInput>
    );
}
