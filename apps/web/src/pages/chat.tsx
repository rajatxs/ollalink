import { useEffect, useState, useMemo, Fragment } from 'react';
import { useParams, useNavigate, NavLink } from 'react-router';
import { z } from 'zod';
import { v4 as uuid } from 'uuid';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { Ellipsis, SquarePen, Pencil, MessageCircleOff, Share, Earth, Flag, Trash } from 'lucide-react';
import { PromptField } from '@/components/prompt-field';
import { LayoutContainer } from '@/components/layout-container';
import { Button } from '@/components/ui/button';
import config from '@/lib/config';
import { MessageBlock, MessageBlockSkeleton } from '@/features/message/MessageBlock';
import { MessageList } from '@/features/message/MessageList';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent, EmptyMedia } from '@/components/ui/empty';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useChatStore } from '@/store/chat';
import { useChatInfo } from '@/hooks/chat';
import { useMessagesByChatId } from '@/hooks/message';
import { ShareChatDialog } from '@/features/chat/ShareChatDialog';
import { RenameChatDialog } from '@/features/chat/RenameChatDialog';
import { ReportChatDialog } from '@/features/chat/ReportChatDialog';
import { DeleteChatConfirmDialog } from '@/features/chat/DeleteChatConfirm';
import type { IMessage } from '@/features/message/types';

export default function Chat() {
    const chatStore = useChatStore();
    const navigate = useNavigate();
    const { chatId = '' } = useParams();
    const [isNewChat, setIsNewChat] = useState<boolean>(chatStore.initialPrompt.length > 0);
    const [isShareDialogOpen, setIsShareDialogOpen] = useState<boolean>(false);
    const [isRenameDialogOpen, setIsRenameDialogOpen] = useState<boolean>(false);
    const [isReportDialogOpen, setIsReportDialogOpen] = useState<boolean>(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false);
    const { data: chatInfo, isLoading: isChatInfoLoading } = useChatInfo(chatId, !isNewChat);
    const { data: messageHistory, isLoading: isMessageHistoryLoading } = useMessagesByChatId(chatId, !isNewChat);
    const { messages, setMessages, sendMessage, status, stop } = useChat({
        messages: messageHistory,
        generateId() {
            return uuid();
        },
        messageMetadataSchema: z.object({
            modelId: z.string().default(chatStore.selectedModelId),
            tokenCount: z.number().default(0),
            createdAt: z.string().default(new Date().toISOString()),
        }),

        transport: new DefaultChatTransport({
            // only send the last message to the server:
            prepareSendMessagesRequest({ messages }) {
                const lastMessage = messages[messages.length - 1];
                return {
                    api: `${config.serverUrl}/api/v1/chat/${chatId}/messages`,
                    body: { message: lastMessage },
                };
            },
        }),
    });
    let contentView: React.ReactNode;
    let chatTitle: string;

    const isChatPublic = useMemo(
        function () {
            return chatInfo ? chatInfo.isPublic : false;
        },
        [chatInfo],
    );

    async function handleSendMessage(model: string, prompt: string) {
        await sendMessage({
            text: prompt,
            metadata: {
                modelId: model,
                tokenCount: 0,
                createdAt: new Date(),
            },
        });
    }

    function handleDelete() {
        navigate('/', { replace: true });
    }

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

            <Button variant={isChatPublic ? 'default' : 'outline'} disabled={isChatInfoLoading} className="hidden md:flex" onClick={() => setIsShareDialogOpen(true)}>
                {isChatPublic ? <Earth /> : <Share />}
                <span>{isChatPublic ? 'Public' : 'Share'}</span>
            </Button>

            <DropdownMenu>
                <Tooltip>
                    <TooltipTrigger asChild disabled={isChatInfoLoading || isChatInfoLoading}>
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

    if (isChatInfoLoading) {
        chatTitle = 'Chat';
        contentView = (
            <MessageList>
                <MessageBlockSkeleton role="user" />
                <MessageBlockSkeleton role="assistant" />
                <MessageBlockSkeleton role="user" />
                <MessageBlockSkeleton role="assistant" />
                <MessageBlockSkeleton role="user" />
                <MessageBlockSkeleton role="assistant" />
            </MessageList>
        );
    } else if (chatInfo) {
        chatTitle = chatInfo.name;
        contentView = (
            <Fragment>
                <MessageList>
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

    useEffect(
        function () {
            if (chatStore.initialPrompt.length > 0) {
                setIsNewChat(true);
                sendMessage({
                    text: chatStore.initialPrompt,
                    metadata: {
                        modelId: chatStore.selectedModelId,
                        tokenCount: 0,
                        createdAt: new Date(),
                    },
                });
                chatStore.setInitialPrompt('');
            } else {
                setIsNewChat(false);
            }
        },
        [chatId],
    );

    useEffect(
        function () {
            if (Array.isArray(messageHistory)) {
                setMessages(messageHistory as IMessage[]);
            }
        },
        [messageHistory],
    );

    return (
        <LayoutContainer title={chatTitle} toolbar={chatInfo && toolbarView}>
            {/* Dialogs */}
            <ShareChatDialog open={isShareDialogOpen} id={chatId} isPublic={chatInfo ? chatInfo.isPublic : false} onOpenChange={setIsShareDialogOpen} />
            <RenameChatDialog open={isRenameDialogOpen} id={chatId} initialName={chatInfo ? chatInfo.name : ''} onOpenChange={setIsRenameDialogOpen} />
            <ReportChatDialog open={isReportDialogOpen} id={chatId} onOpenChange={setIsReportDialogOpen} />
            <DeleteChatConfirmDialog open={isDeleteDialogOpen} id={chatId} onOpenChange={setIsDeleteDialogOpen} onDelete={handleDelete} />

            {/* Content view */}
            {contentView}

            <footer className="shrink-0 p-4 border-t bg-transparent">
                <div className="max-w-2xl mx-auto">
                    <PromptField disabled={!chatInfo} processing={status === 'streaming'} onSend={handleSendMessage} onStop={stop} />
                </div>
            </footer>
        </LayoutContainer>
    );
}
