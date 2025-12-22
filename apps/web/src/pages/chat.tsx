import { useEffect, useState, useMemo, Fragment } from 'react';
import { useParams, useNavigate, NavLink } from 'react-router';
import { Ellipsis, SquarePen, Pencil, MessageCircleOff, Share, Earth, Flag, Trash } from 'lucide-react';
import { PromptField } from '@/components/prompt-field';
import { LayoutContainer } from '@/components/layout-container';
import { Button } from '@/components/ui/button';
import { MessageList } from '@/components/message-list';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent, EmptyMedia } from '@/components/ui/empty';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useChatStore } from '@/store/chat';
import { useChat } from '@/hooks/chat';
import { useMessageActivity } from '@/hooks/message';
import { ShareChatDialog } from '@/features/chat/ShareChatDialog';
import { RenameChatDialog } from '@/features/chat/RenameChatDialog';
import { ReportChatDialog } from '@/features/chat/ReportChatDialog';
import { DeleteChatConfirmDialog } from '@/features/chat/DeleteChatConfirm';

export default function Chat() {
    const chatStore = useChatStore();
    const navigate = useNavigate();
    const { chatId = '' } = useParams();
    const [isNewChat, setIsNewChat] = useState<boolean>(chatStore.initialPrompt.length > 0);
    const [isShareDialogOpen, setIsShareDialogOpen] = useState<boolean>(false);
    const [isRenameDialogOpen, setIsRenameDialogOpen] = useState<boolean>(false);
    const [isReportDialogOpen, setIsReportDialogOpen] = useState<boolean>(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false);
    const { messages, sendMessage, isProcessing, isChatHistoryLoading } = useMessageActivity(chatId, isNewChat);
    const { data: chat, isLoading: isChatLoading } = useChat(chatId, !isNewChat);
    let contentView: React.ReactNode;
    let chatTitle: string;

    const isChatPublic = useMemo(
        function () {
            return chat ? chat.isPublic : false;
        },
        [chat],
    );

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

            <Button variant={isChatPublic ? 'default' : 'outline'} disabled={isChatLoading} className="hidden md:flex" onClick={() => setIsShareDialogOpen(true)}>
                {isChatPublic ? <Earth /> : <Share />}
                <span>{isChatPublic ? 'Public' : 'Share'}</span>
            </Button>

            <DropdownMenu>
                <Tooltip>
                    <TooltipTrigger asChild disabled={isChatLoading || isChatHistoryLoading}>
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

    if (isChatLoading) {
        chatTitle = 'Chat';
        contentView = (
            <Fragment>
                <main className="flex flex-col grow justify-center items-center overflow-y-hidden h-full w-full p-4">
                    <MessageList loading={true} messages={[]} />
                </main>

                <footer className="shrink-0 p-4 border-t bg-transparent">
                    <div className="max-w-2xl mx-auto">
                        <PromptField disabled={true} processing={false} onSend={function () {}} />
                    </div>
                </footer>
            </Fragment>
        );
    } else if (chat) {
        chatTitle = chat.name;
        contentView = (
            <Fragment>
                <main className="flex flex-col grow justify-center items-center overflow-y-auto w-full p-4">
                    <MessageList loading={isChatHistoryLoading} messages={messages} />
                </main>

                <footer className="shrink-0 p-4 border-t bg-transparent">
                    <div className="max-w-2xl mx-auto">
                        <PromptField processing={isProcessing} onSend={sendMessage} />
                    </div>
                </footer>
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
                sendMessage(chatStore.selectedModelId, chatStore.initialPrompt);
                chatStore.setInitialPrompt('');
            } else {
                setIsNewChat(false);
            }
        },
        [chatId],
    );

    return (
        <LayoutContainer title={chatTitle} toolbar={chat && toolbarView}>
            {/* Dialogs */}
            <ShareChatDialog open={isShareDialogOpen} id={chatId} isPublic={chat ? chat.isPublic : false} onOpenChange={setIsShareDialogOpen} />
            <RenameChatDialog open={isRenameDialogOpen} id={chatId} initialName={chat ? chat.name : ''} onOpenChange={setIsRenameDialogOpen} />
            <ReportChatDialog open={isReportDialogOpen} id={chatId} onOpenChange={setIsReportDialogOpen} />
            <DeleteChatConfirmDialog open={isDeleteDialogOpen} id={chatId} onOpenChange={setIsDeleteDialogOpen} onDelete={handleDelete} />

            {/* Content view */}
            {contentView}
        </LayoutContainer>
    );
}
