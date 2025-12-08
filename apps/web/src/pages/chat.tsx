import { useEffect, useState, Fragment } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Ellipsis, Trash, Pencil } from 'lucide-react';
import { PromptField } from '@/components/prompt-field';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { LayoutContainer } from '@/components/layout-container';
import { Button } from '@/components/ui/button';
import { MessageList } from '@/components/message-list';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useChatStore } from '@/store/chat';
import { useChat } from '@/hooks/chat';
import { useMessageActivity } from '@/hooks/message';
import { RenameChatDialogContent, DeleteChatConfirmDialog } from '@/features/chat/components';

export default function Chat() {
    const chatStore = useChatStore();
    const navigate = useNavigate();
    const { chatId = '' } = useParams();
    const [isNewChat, setIsNewChat] = useState<boolean>(chatStore.initialPrompt.length > 0);
    const [isRenameDialogOpen, setIsRenameDialogOpen] = useState<boolean>(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false);
    const { messages, sendMessage, error: messageError, isProcessing, isChatHistoryLoading } = useMessageActivity(chatId, isNewChat);
    const { data: chat, isLoading: isChatLoading } = useChat(chatId, !isNewChat);

    function handleDelete() {
        navigate('/', { replace: true });
    }

    const toolbarView = (
        <Fragment>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost">
                        <Ellipsis />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="min-w-48" align="end" side="bottom">
                    <DropdownMenuLabel>Chat Options</DropdownMenuLabel>
                    <DropdownMenuGroup>
                        <DropdownMenuItem onClick={() => setIsRenameDialogOpen(true)}>
                            <Pencil />
                            <span>Rename</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setIsDeleteDialogOpen(true)}>
                            <Trash />
                            <span>Delete</span>
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        </Fragment>
    );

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
        <LayoutContainer title={chat ? chat.name : 'New chat'} toolbar={toolbarView}>
            {/* Dialogs */}
            <RenameChatDialogContent open={isRenameDialogOpen} id={chatId} initialName={chat ? chat.name : ''} onOpenChange={setIsRenameDialogOpen} />
            <DeleteChatConfirmDialog open={isDeleteDialogOpen} id={chatId} onOpenChange={setIsDeleteDialogOpen} onDelete={handleDelete} />

            <main className="flex flex-col grow justify-center items-center overflow-y-auto w-full p-4">
                <MessageList loading={isChatHistoryLoading} messages={messages} />
            </main>

            <footer className="shrink-0 p-4 border-t bg-transparent">
                <div className="max-w-2xl mx-auto">
                    {messageError.length > 0 && (
                        <Alert variant="destructive" className="mb-4">
                            <AlertTitle>Error</AlertTitle>
                            <AlertDescription>{messageError}</AlertDescription>
                        </Alert>
                    )}
                    <PromptField disabled={false} processing={isProcessing} onSend={sendMessage} />
                </div>
            </footer>
        </LayoutContainer>
    );
}
