import { useState, useEffect } from 'react';
import { clsx } from 'clsx';
import { useCopyToClipboard } from '@uidotdev/usehooks';
import { Copy, Download, Check } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Spinner } from '@/components/ui/spinner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useModel } from '@/hooks/models';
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
            <div data-message-id={message.id} className="flex justify-start w-auto mt-3 items-start gap-3">
                <UserMessageAvatar />
                <div className="p-3 rounded-xl bg-neutral-100 dark:bg-neutral-800">{message.content}</div>
            </div>
        );
    } else {
        return (
            <div data-message-id={message.id} className="flex flex-row items-start mb-8 gap-3">
                {/* Model Tooltip */}
                <Tooltip>
                    <TooltipTrigger className="mt-4">
                        <AssistantMessageAvatar
                            model={message.modelId}
                            loading={message.status === 'pending' || message.status === 'processing'}
                            className="shrink-0 size-10"
                            iconClassName="size-5"
                        />
                    </TooltipTrigger>
                    <MessageModelTooltipContent modelId={message.modelId} />
                </Tooltip>

                {/* Message Content */}
                <div className="flex-1 min-w-0 leading-relaxed">
                    <MessageContent status={message.status} content={message.content} />

                    {/* Message Actions */}
                    <div className={clsx(message.status === 'done' ? 'flex' : 'hidden', 'mt-2', 'gap-2')}>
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
