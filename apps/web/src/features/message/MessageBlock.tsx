import { useState, useEffect } from 'react';
import { clsx } from 'clsx';
import { useCopyToClipboard } from '@uidotdev/usehooks';
import { Copy, Download, Check, Volume2, Pause } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useModel } from '@/features/global/hooks';
import { AssistantMessageAvatar, UserMessageAvatar } from '@/components/message-avatar';
import { Message, MessageAction, MessageActions, MessageToolbar } from '@/components/ai-elements/message';
import { MessageContent as UIMessageContent, MessageResponse } from '@/components/ai-elements/message';
import { Reasoning, ReasoningContent, ReasoningTrigger } from '@/components/ai-elements/reasoning';
import type { IMessage, IMessageRole } from './types';

interface IMessageBlockProps {
    loading: boolean;
    message: IMessage;
}

export function MessageBlock(props: IMessageBlockProps) {
    const [, copyToClipboard] = useCopyToClipboard();
    const [isCopied, setIsCopied] = useState<boolean>(false);
    const [isDownloading, setIsDownloading] = useState<boolean>(false);
    const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
    const role = props.message.role;
    const { modelId = '' } = props.message.metadata || {};

    let itemsView = props.message.parts.map(function (part, index) {
        const itemKey = `${props.message.id}:${part.type}:${index}`;

        if (part.type === 'text' && part.text.length > 0) {
            return (
                <MessageResponse key={itemKey} className="app-message-response">
                    {part.text}
                </MessageResponse>
            );
        } else if (part.type === 'reasoning' && part.text.length > 0) {
            return (
                <Reasoning key={itemKey} defaultOpen={false} isStreaming={props.loading} className="w-full mb-2">
                    <ReasoningTrigger />
                    <ReasoningContent>{part.text}</ReasoningContent>
                </Reasoning>
            );
        } else {
            return null;
        }
    });

    /** Returns the text content of the message */
    function getTextContent(): string {
        return props.message.parts
            .filter((part) => part.type === 'text')
            .map((part) => part.text)
            .join('');
    }

    /** Copies the text content of the message to the clipboard */
    function handleCopy() {
        copyToClipboard(getTextContent());
        setIsCopied(true);
    }

    /** Downloads the text content of the message */
    function handleDownload() {
        try {
            setIsDownloading(true);
            const blob = new Blob([getTextContent()], { type: 'text/markdown' });
            const urlToDownload = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = urlToDownload;
            link.download = 'response.md';
            link.click();
        } catch (error) {
            console.error(error);
        } finally {
            setIsDownloading(false);
        }
    }

    /** Speaks the text content of the message */
    function handleListen() {
        let utterance: SpeechSynthesisUtterance | null;

        if (isSpeaking) {
            speechSynthesis.cancel();
            setIsSpeaking(false);
        } else {
            if (window['SpeechSynthesisUtterance']) {
                // Stop anything already speaking
                speechSynthesis.cancel();
                utterance = new SpeechSynthesisUtterance(getTextContent());

                function stop() {
                    setIsSpeaking(false);
                }

                utterance.onend = stop;
                utterance.onpause = stop;
                utterance.onerror = stop;

                speechSynthesis.speak(utterance);
                setIsSpeaking(true);
            }
        }
    }

    /** Sets the copied state to false after 10 seconds */
    useEffect(
        function () {
            if (isCopied) {
                setTimeout(function () {
                    setIsCopied(false);
                }, 10000);
            }
        },
        [isCopied],
    );

    if (role === 'user') {
        return (
            <div className="relative">
                <div className="float-start">
                    <UserMessageAvatar />
                </div>

                <div className="ml-12">
                    <Message from={props.message.role}>
                        <UIMessageContent className="text-base">{itemsView}</UIMessageContent>
                    </Message>
                </div>
            </div>
        );
    } else {
        return (
            <div className="relative mb-5">
                <Tooltip>
                    <TooltipTrigger className="float-start -mt-2">
                        <AssistantMessageAvatar model={modelId} loading={props.loading} className="shrink-0 size-10" iconClassName="size-5" />
                    </TooltipTrigger>
                    <MessageModelTooltipContent modelId={modelId} />
                </Tooltip>

                <div className="ml-12">
                    <Message from={props.message.role}>
                        <UIMessageContent className="text-base">{itemsView}</UIMessageContent>
                        <MessageToolbar className={clsx(props.loading ? 'hidden' : 'flex', 'mt-0')}>
                            <MessageActions className="gap-2">
                                <MessageAction variant="outline" label="Copy" tooltip="Copy" disabled={isCopied} onClick={handleCopy}>
                                    {isCopied ? <Check /> : <Copy />}
                                </MessageAction>
                                <MessageAction variant="outline" label="Download" tooltip="Download" disabled={isDownloading} onClick={handleDownload}>
                                    <Download />
                                </MessageAction>
                                <MessageAction variant={isSpeaking ? 'destructive' : 'outline'} label="Listen" tooltip={isSpeaking ? 'Stop' : 'Listen'} onClick={handleListen}>
                                    {isSpeaking ? <Pause /> : <Volume2 />}
                                </MessageAction>
                            </MessageActions>
                        </MessageToolbar>
                    </Message>
                </div>
            </div>
        );
    }
}

export function MessageBlockSkeleton(props: { role: IMessageRole }) {
    if (props.role === 'user') {
        return (
            <div>
                <div className="flex flex-row gap-2 w-full">
                    <Skeleton className="size-10 rounded-full dark:bg-neutral-900" />
                    <Skeleton className={clsx('w-sm', 'h-10', 'dark:bg-neutral-900')} />
                </div>
            </div>
        );
    } else {
        return (
            <div>
                <div className="flex flex-row gap-2 w-full">
                    <Skeleton className="size-10 rounded-full dark:bg-neutral-900" />
                    <Skeleton className={clsx('w-full', 'h-20', 'dark:bg-neutral-900')} />
                </div>
            </div>
        );
    }
}

function MessageModelTooltipContent({ modelId }: { modelId: string }) {
    const { data, isLoading } = useModel(modelId);

    if (isLoading) {
        return <TooltipContent side="right">...</TooltipContent>;
    } else if (data) {
        return (
            <TooltipContent side="right">
                <p>
                    {data.name} ({data.size}B parameters)
                </p>
            </TooltipContent>
        );
    }
}
