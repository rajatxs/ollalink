import { useState, useEffect } from 'react';
import { clsx } from 'clsx';
import { useCopyToClipboard } from '@uidotdev/usehooks';
import { Copy, Download, Check, Volume2, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Spinner } from '@/components/ui/spinner';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useModel } from '@/hooks/models';
import { AssistantMessageAvatar, UserMessageAvatar } from '@/components/message-avatar';
import { Message, MessageAction, MessageActions, MessageContent, MessageResponse, MessageToolbar } from '@/components/ai-elements/message';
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

        if (part.type === 'text') {
            return (
                <Message key={itemKey} from={role}>
                    <MessageContent className="text-base">
                        <MessageResponse>{part.text}</MessageResponse>
                    </MessageContent>
                </Message>
            );
        } else {
            return null;
        }
    });

    function getTextContent(): string {
        return props.message.parts
            .filter((part) => part.type === 'text')
            .map((part) => part.text)
            .join('');
    }

    function handleCopy() {
        copyToClipboard(getTextContent());
        setIsCopied(true);
    }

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
        return itemsView;
    } else {
        return (
            <div className="relative">
                <Tooltip>
                    <TooltipTrigger className="float-start -mt-2">
                        <AssistantMessageAvatar model={modelId} loading={props.loading} className="shrink-0 size-10" iconClassName="size-5" />
                    </TooltipTrigger>
                    <MessageModelTooltipContent modelId={modelId} />
                </Tooltip>

                <div className="ml-12">
                    {itemsView}
                    <MessageToolbar className={clsx(props.loading ? 'hidden' : 'flex')}>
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
                </div>
            </div>
        );
    }
}

export function MessageBlockSkeleton(props: { role: IMessageRole }) {
    if (props.role === 'user') {
        return (
            <div>
                <div className="flex flex-row gap-2 w-full justify-end">
                    <Skeleton className={clsx('w-sm', 'h-8', 'dark:bg-neutral-900')} />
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

export function MessageBlock2({ message, loading }: IMessageBlockProps) {
    const [, copyToClipboard] = useCopyToClipboard();
    const modelId = message.metadata ? message.metadata.modelId : '';
    const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
    const [isCopied, setIsCopied] = useState<boolean>(false);
    const [isDownloading, setIsDownloading] = useState<boolean>(false);
    const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

    function handleCopyMessageContent() {
        copyToClipboard('');
        setIsCopied(true);
    }

    function handleDownloadMessageContent() {
        try {
            setIsDownloading(true);
            const blob = new Blob([''], { type: 'text/markdown' });
            const urlToDownload = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = urlToDownload;
            link.download = `chat_response_${Date.now()}.md`;
            link.click();
        } catch (error) {
            console.error(error);
        } finally {
            setIsDownloading(false);
        }
    }

    function handleListenAction() {
        let utterance: SpeechSynthesisUtterance | null;

        if (isSpeaking) {
            speechSynthesis.cancel();
            setIsSpeaking(false);
        } else {
            if (window['SpeechSynthesisUtterance']) {
                // Stop anything already speaking
                speechSynthesis.cancel();
                utterance = new SpeechSynthesisUtterance('');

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

    useEffect(function () {
        return function () {
            speechSynthesis.cancel();

            if (isSpeaking) {
                setIsSpeaking(false);
            }
        };
    }, []);

    if (message.role === 'user') {
        return (
            <div data-message-id={message.id} className="flex justify-start w-auto mt-3 items-start gap-3">
                <UserMessageAvatar />
                <div className="p-3 rounded-xl bg-neutral-100 dark:bg-neutral-800">
                    {message.parts.map(function (part: any, index: any) {
                        if (part.type === 'text') {
                            return <div key={`${message.id}-${index}`}>{part.text}</div>;
                        }
                    })}
                </div>
            </div>
        );
    } else {
        return (
            <div data-message-id={message.id} className="flex flex-row items-start mb-8 gap-3">
                {/* Model Tooltip */}
                <Tooltip>
                    <TooltipTrigger className="mt-4">
                        <AssistantMessageAvatar model={modelId} loading={loading} className="shrink-0 size-10" iconClassName="size-5" />
                    </TooltipTrigger>
                    <MessageModelTooltipContent modelId={modelId} />
                </Tooltip>

                {/* Message Content */}
                <div className="flex-1 min-w-0 leading-relaxed">
                    {/* <MessageContent content={message.parts} /> */}

                    {/* Message Actions */}
                    <div className={clsx(false ? 'flex' : 'hidden', 'mt-2', 'gap-2')}>
                        {/* Copy Button */}
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="outline" size="sm" disabled={isCopied} onClick={handleCopyMessageContent}>
                                    {isCopied ? <Check /> : <Copy />}
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent side="bottom">
                                <p>Copy</p>
                            </TooltipContent>
                        </Tooltip>

                        {/* Download Button */}
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="outline" size="sm" disabled={isDownloading} onClick={handleDownloadMessageContent}>
                                    {isDownloading ? <Spinner /> : <Download />}
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent side="bottom">
                                <p>Download</p>
                            </TooltipContent>
                        </Tooltip>

                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant={isSpeaking ? 'destructive' : 'outline'}
                                    size="sm"
                                    className={clsx(canSpeak ? 'inline-flex' : 'hidden')}
                                    onClick={handleListenAction}>
                                    {isSpeaking ? <Pause /> : <Volume2 />}
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent side="bottom">
                                <p>{isSpeaking ? 'Stop' : 'Listen'}</p>
                            </TooltipContent>
                        </Tooltip>
                    </div>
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
