import { useRef, useMemo, useEffect, useCallback, memo } from 'react';
import { Lightbulb, Earth, Paperclip } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useModels } from '@/features/global/hooks';
import { Attachment, AttachmentPreview, AttachmentRemove, AttachmentInfo, Attachments } from '@/components/ai-elements/attachments';
import {
    PromptInput,
    PromptInputHeader,
    PromptInputBody,
    PromptInputButton,
    type PromptInputMessage,
    PromptInputSubmit,
    PromptInputTextarea,
    PromptInputFooter,
    PromptInputTools,
    PromptInputSpeechButton,
    usePromptInputAttachments,
    usePromptInputController,
} from '@/components/ai-elements/prompt-input';
import { ChatModelSelector } from './ChatModelSelector';

import type { ChatStatus } from 'ai';
import type { IChatSubmitData } from './types';

export type ChatInputProps = {
    status: ChatStatus;
    onSubmit(data: IChatSubmitData): void;
    onStop(): void;
};

function PromptInputAttachmentsDisplay() {
    const attachments = usePromptInputAttachments();

    if (attachments.files.length === 0) {
        return null;
    }

    return (
        <Attachments variant="inline">
            {attachments.files.map(function (attachment) {
                return (
                    <Attachment data={attachment} key={attachment.id} onRemove={() => attachments.remove(attachment.id)}>
                        <AttachmentPreview />
                        <AttachmentInfo />
                        <AttachmentRemove />
                    </Attachment>
                );
            })}
        </Attachments>
    );
}

export function ChatInput(props: ChatInputProps) {
    const { data: models = [] } = useModels();
    const controller = usePromptInputController();
    const attachments = usePromptInputAttachments();
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    let featureOptionView: React.ReactNode[] = [];

    // model features
    const modelFeatures = useMemo(
        function () {
            if (controller.modelId.value.length > 0 && Array.isArray(models)) {
                const _model = models.find((_model) => _model.id === controller.modelId.value);
                return _model ? _model.features : [];
            } else {
                return [];
            }
        },
        [controller.modelId.value, models],
    );

    // has attachments
    const hasAttachments = useMemo(
        function () {
            return attachments.files.length > 0;
        },
        [attachments.files],
    );

    /** Handle prompt submit */
    function handleSubmit(message: PromptInputMessage) {
        if (props.status === 'streaming' && typeof props.onStop === 'function') {
            props.onStop();
            return;
        }

        if (message.text.length === 0) {
            return;
        }

        console.log('message:', message);

        if (typeof props.onSubmit === 'function') {
            props.onSubmit({
                modelId: controller.modelId.value,
                text: message.text,
                isThinking: controller.reasoning.isEnabled,
                enableWebSearch: controller.webSearch.isEnabled,
                attachments: message.files,
            });
        }

        controller.textInput.clear();
    }

    // attachment feature
    featureOptionView.push(
        <Tooltip key="feature_attachment">
            <TooltipTrigger asChild>
                <PromptInputButton type="button" variant="outline" onClick={attachments.openFileDialog}>
                    <Paperclip size={16} />
                </PromptInputButton>
            </TooltipTrigger>
            <TooltipContent>Add files</TooltipContent>
        </Tooltip>,
    );

    // reasoning feature
    if (modelFeatures.includes('thinking')) {
        featureOptionView.push(
            <Tooltip key="feature_reasoning">
                <TooltipTrigger asChild>
                    <PromptInputButton type="button" variant={controller.reasoning.isEnabled ? 'default' : 'outline'} onClick={controller.reasoning.toggle}>
                        <Lightbulb size={16} />
                    </PromptInputButton>
                </TooltipTrigger>
                <TooltipContent>Reasoning</TooltipContent>
            </Tooltip>,
        );
    }

    // web search feature
    if (modelFeatures.includes('web_search')) {
        featureOptionView.push(
            <Tooltip key="feature_web_search">
                <TooltipTrigger asChild>
                    <PromptInputButton type="button" variant={controller.webSearch.isEnabled ? 'default' : 'outline'} onClick={controller.webSearch.toggle}>
                        <Earth size={16} />
                    </PromptInputButton>
                </TooltipTrigger>
                <TooltipContent>Web search</TooltipContent>
            </Tooltip>,
        );
    }

    useEffect(
        function () {
            console.log('model change', controller.modelId.value);
            controller.reasoning.setIsEnabled(false);
            controller.webSearch.setIsEnabled(false);
        },
        [controller.modelId.value],
    );

    useEffect(function () {
        if (attachments.fileInputRef.current instanceof HTMLInputElement) {
            const acceptedFileFormats = [
                'txt',
                'md',
                'html',
                'json',
                'yml',
                'toml',
                'yaml',
                'ini',
                'xml',
                'csv',
                'js',
                'mjs',
                'ts',
                'tsx',
                'jsx',
                'py',
                'java',
                'kt',
                'kts',
                'php',
                'sql',
            ];

            attachments.fileInputRef.current.accept = acceptedFileFormats.map((ext) => '.' + ext).join();
        }
    }, []);

    return (
        <PromptInput onSubmit={handleSubmit}>
            <PromptInputHeader className={hasAttachments ? 'p-auto' : 'p-0'}>
                <PromptInputAttachmentsDisplay />
            </PromptInputHeader>

            <PromptInputBody enterKeyHint="send">
                <PromptInputTextarea id="chatPromptTextField" ref={textareaRef} onChange={(e) => controller.textInput.setInput(e.target.value)} />
            </PromptInputBody>

            <PromptInputFooter className="border-t bg-neutral-50 dark:bg-neutral-900">
                <PromptInputTools className="gap-2">
                    <ChatModelSelector />
                    {featureOptionView}
                </PromptInputTools>

                <PromptInputTools className="gap-2">
                    <PromptInputSpeechButton textareaRef={textareaRef} onTranscriptionChange={controller.textInput.setInput} />
                    <PromptInputSubmit status={props.status} disabled={controller.modelId.value.length === 0} />
                </PromptInputTools>
            </PromptInputFooter>
        </PromptInput>
    );
}
