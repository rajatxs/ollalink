import { useState, useEffect } from 'react';
import { clsx } from 'clsx';
import { useCopyToClipboard } from '@uidotdev/usehooks';
import { Copy, Download, Check } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Spinner } from '@/components/ui/spinner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { AssistantMessageAvatar, UserMessageAvatar } from './message-avatar';
import { MessageContent } from './message-content';
import type { IMessage } from '@/types/message';

interface IMessageBlockProps {
    message: IMessage;
}

export function MessageBlock({ message }: IMessageBlockProps) {
    const [, copyToClipboard] = useCopyToClipboard();
    const [isCopied, setIsCopied] = useState<boolean>(false);
    const [isDownloading, setIsDownloading] = useState<boolean>(false);

    function handleCopyMessageContent() {
        copyToClipboard(message.content);
        setIsCopied(true);
    }

    function handleDownloadMessageContent() {
        try {
            setIsDownloading(true);
            const blob = new Blob([message.content], { type: 'text/markdown' });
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

    if (message.role === 'user') {
        return (
            <div data-message-id={message.id} className="flex justify-start w-auto items-start gap-3">
                <UserMessageAvatar />
                <div style={{}} className="p-3 rounded-xl bg-neutral-100 dark:bg-neutral-800">
                    {message.content}
                </div>
            </div>
        );
    } else {
        return (
            <div data-message-id={message.id} className="flex flex-row items-start mb-8 gap-3">
                <AssistantMessageAvatar model={message.modelId} loading={!message.isDone} className="shrink-0 size-8 mt-5" iconClassName="size-5" />
                <div className="flex-1 min-w-0 leading-relaxed">
                    <MessageContent content={message.content} isDone={message.isDone} />
                    <div className={clsx(message.isDone ? 'flex' : 'hidden', 'mt-2', 'gap-2')}>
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
                    </div>
                </div>
            </div>
        );
    }
}
