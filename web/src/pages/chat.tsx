import { useEffect, useState, Fragment } from 'react';
import { useParams, useNavigate, NavLink } from 'react-router';
import { Ellipsis, SquarePen, Pencil, MessageCircleOff, Share, Earth, Flag, Trash } from 'lucide-react';
import { LayoutContainer } from '@/components/layout-container';
import { Button } from '@/components/ui/button';
import { MessageBlock, MessageBlockSkeleton } from '@/features/message/MessageBlock';
import { ChatInput } from '@/features/chat/ChatPrompt';
import { MessageList } from '@/features/message/MessageList';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent, EmptyMedia } from '@/components/ui/empty';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useChatStore } from '@/features/chat/store';
import { useChatActivity } from '@/features/chat/hooks';
import { ShareChatDialog } from '@/features/chat/ShareChatDialog';
import { RenameChatDialog } from '@/features/chat/RenameChatDialog';
import { ReportChatDialog } from '@/features/chat/ReportChatDialog';
import { DeleteChatConfirmDialog } from '@/features/chat/DeleteChatConfirm';
import type { IMessage } from '@/features/message/types';
import type { IChatSubmitData } from '@/features/chat/types';

export default function Chat() {
    const chatStore = useChatStore();
    const navigate = useNavigate();
    const { chatId = '' } = useParams();
    const initialSubmitData = chatStore.initialChatSubmitData;

    const [isNewChat, setIsNewChat] = useState<boolean>(Boolean(initialSubmitData));
    const [isShareDialogOpen, setIsShareDialogOpen] = useState<boolean>(false);
    const [isRenameDialogOpen, setIsRenameDialogOpen] = useState<boolean>(false);
    const [isReportDialogOpen, setIsReportDialogOpen] = useState<boolean>(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false);
    const { isLoading, info, messages, sendMessage, status, stop } = useChatActivity(chatId, isNewChat);
    const isPublic = info ? info.isPublic : false;
    let contentView: React.ReactNode;
    let chatTitle: string;

    async function handleSendMessage(data: IChatSubmitData) {
        await sendMessage({
            text: data.text,
            metadata: {
                thinking: data.isThinking,
                websearch: data.enableWebSearch,
                modelId: data.modelId,
                tokenCount: 0,
                createdAt: new Date(),
            },
        });
    }

    function handleDelete() {
        navigate('/', { replace: true });
    }

    useEffect(
        function () {
            if (initialSubmitData) {
                setIsNewChat(true);
                sendMessage({
                    text: initialSubmitData.text,
                    metadata: {
                        thinking: initialSubmitData.isThinking,
                        websearch: initialSubmitData.enableWebSearch,
                        modelId: initialSubmitData.modelId,
                        tokenCount: 0,
                        createdAt: new Date(),
                    },
                });
                chatStore.setInitialChatSubmitData(null);
            } else {
                setIsNewChat(false);
            }
        },
        [chatId],
    );

    const toolbarView = (
        <Fragment>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="outline" asChild className="inline-flex md:hidden">
                        <NavLink to="/">
                            <SquarePen />
                        </NavLink>
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>New chat</p>
                </TooltipContent>
            </Tooltip>

            <Button variant={isPublic ? 'default' : 'outline'} disabled={isLoading} className="hidden md:flex" onClick={() => setIsShareDialogOpen(true)}>
                {isPublic ? <Earth /> : <Share />}
                <span>{isPublic ? 'Public' : 'Share'}</span>
            </Button>

            <DropdownMenu>
                <Tooltip>
                    <TooltipTrigger asChild disabled={isLoading || isLoading}>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline">
                                <Ellipsis />
                            </Button>
                        </DropdownMenuTrigger>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>More options</p>
                    </TooltipContent>
                </Tooltip>

                <DropdownMenuContent className="min-w-48 rounded-md" align="end" side="bottom">
                    <DropdownMenuGroup>
                        <DropdownMenuItem className="md:hidden h-9 px-3 rounded-md" onClick={() => setIsShareDialogOpen(true)}>
                            <Share />
                            <span>Share</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="md:hidden" />

                        <DropdownMenuItem className="h-9 px-3 rounded-md" onClick={() => setIsRenameDialogOpen(true)}>
                            <Pencil />
                            <span>Rename</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="h-9 px-3 rounded-md" onClick={() => setIsReportDialogOpen(true)}>
                            <Flag />
                            <span>Report</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive" className="h-9 px-3 rounded-md" onClick={() => setIsDeleteDialogOpen(true)}>
                            <Trash />
                            <span>Delete</span>
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        </Fragment>
    );

    if (isLoading) {
        chatTitle = 'Chat';
        contentView = (
            <MessageList streaming={false}>
                <MessageBlockSkeleton role="user" />
                <MessageBlockSkeleton role="assistant" />
                <MessageBlockSkeleton role="user" />
                <MessageBlockSkeleton role="assistant" />
                <MessageBlockSkeleton role="user" />
                <MessageBlockSkeleton role="assistant" />
            </MessageList>
        );
    } else if (info) {
        chatTitle = info.name;
        contentView = (
            <Fragment>
                <MessageList streaming={status === 'streaming'}>
                    {messages.map(function (message, messageIndex) {
                        const isLastMessage = messageIndex === messages.length - 1;
                        return <MessageBlock key={message.id} loading={isLastMessage && status === 'streaming'} message={message as IMessage} />;
                    })}
                </MessageList>
            </Fragment>
        );
    } else {
        chatTitle = 'Chat not found';
        contentView = (
            <Empty>
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <MessageCircleOff />
                    </EmptyMedia>
                    <EmptyTitle>Chat not found</EmptyTitle>
                    <EmptyDescription>The chat you are looking for does not exist or has been deleted.</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                    <Button onClick={() => navigate('/')}>Start a new chat</Button>
                </EmptyContent>
            </Empty>
        );
    }

    return (
        <LayoutContainer title={chatTitle} toolbar={info && toolbarView}>
            {/* Dialogs */}
            <ShareChatDialog open={isShareDialogOpen} id={chatId} isPublic={info ? info.isPublic : false} onOpenChange={setIsShareDialogOpen} />
            <RenameChatDialog open={isRenameDialogOpen} id={chatId} initialName={info ? info.name : ''} onOpenChange={setIsRenameDialogOpen} />
            <ReportChatDialog open={isReportDialogOpen} id={chatId} onOpenChange={setIsReportDialogOpen} />
            <DeleteChatConfirmDialog open={isDeleteDialogOpen} id={chatId} onOpenChange={setIsDeleteDialogOpen} onDelete={handleDelete} />

            {/* Content view */}
            {contentView}

            <footer className="shrink-0 p-4 border-t bg-transparent">
                <div className="max-w-2xl mx-auto">
                    <ChatInput status={status} onSubmit={handleSendMessage} onStop={stop} />
                </div>
            </footer>
        </LayoutContainer>
    );
}
