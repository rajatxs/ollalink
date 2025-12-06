import { useEffect, useState, Fragment } from 'react';
import { useParams } from 'react-router';
import { Edit } from 'lucide-react';
import { PromptField } from '@/components/prompt-field';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { LayoutContainer } from '@/components/layout-container';
import { Button } from '@/components/ui/button';
import { MessageList } from '@/components/message-list';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useChatStore } from '@/store/chat';
import { useChat, useUpdateChat } from '@/hooks/chat';
import { useMessageActivity } from '@/hooks/message';

export default function Chat() {
    const chatStore = useChatStore();
    const { chatId = '' } = useParams();
    const [isNewChat, setIsNewChat] = useState<boolean>(chatStore.initialPrompt.length > 0);
    const [isRenameDialogOpen, setIsRenameDialogOpen] = useState<boolean>(false);
    const { messages, sendMessage, error: messageError, isProcessing, isChatHistoryLoading } = useMessageActivity(chatId, isNewChat);
    const { data: chat, isLoading: isChatLoading } = useChat(chatId, !isNewChat);

    const toolbarView = (
        <Fragment>
            <Dialog open={isRenameDialogOpen} onOpenChange={setIsRenameDialogOpen}>
                <DialogTrigger asChild>
                    <Button variant="outline" size="sm" disabled={isChatLoading} onClick={() => setIsRenameDialogOpen(true)}>
                        <Edit />
                        <span>Rename</span>
                    </Button>
                </DialogTrigger>
                <RenameChatDialogContent id={chatId} name={chat ? chat.name : ''} onRename={() => setIsRenameDialogOpen(false)} />
            </Dialog>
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

function RenameChatDialogContent({ id, name, onRename }: { id: string; name: string; onRename: () => void }) {
    const updateChat = useUpdateChat(id);
    const [nameInput, setNameInput] = useState('');

    async function handleSubmit() {
        await updateChat.mutateAsync({ name: nameInput });
        onRename();
    }

    useEffect(
        function () {
            setNameInput(name);
        },
        [name],
    );

    return (
        <DialogContent showCloseButton={false} className="sm:max-w-[425px]">
            <DialogHeader>
                <DialogTitle>Rename</DialogTitle>
                <DialogDescription>Provide a new name for this chat.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
                <div className="grid gap-3">
                    <Label htmlFor="name-1">Name</Label>
                    <Input id="name-1" name="name" minLength={2} maxLength={100} value={nameInput} onChange={(e) => setNameInput(e.target.value)} />
                </div>
            </div>

            {updateChat.error && (
                <Alert variant="destructive">
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{updateChat.error.message}</AlertDescription>
                </Alert>
            )}

            <DialogFooter>
                <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button type="submit" disabled={nameInput.length < 2 || updateChat.isPending} onClick={handleSubmit}>
                    Rename
                </Button>
            </DialogFooter>
        </DialogContent>
    );
}
