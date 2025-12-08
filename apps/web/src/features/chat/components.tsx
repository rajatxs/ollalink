import { useEffect, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useUpdateChat, useDeleteChat } from '@/hooks/chat';

type RenameChatDialogContentProps = {
    id: string;
    initialName: string;
    open: boolean;
    onOpenChange(open: boolean): void;
};

type DeleteChatConfirmDialogProps = {
    id: string;
    open: boolean;
    onOpenChange(open: boolean): void;
    onDelete(): void;
};

export function RenameChatDialogContent(props: RenameChatDialogContentProps) {
    const updateChat = useUpdateChat(props.id);
    const [nameInput, setNameInput] = useState('');

    /** Handle rename action */
    async function handleSubmit() {
        await updateChat.mutateAsync({ name: nameInput });
        props.onOpenChange(false);
    }

    useEffect(
        function () {
            setNameInput(props.initialName);
        },
        [props.initialName],
    );

    return (
        <Dialog open={props.open} onOpenChange={props.onOpenChange}>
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
        </Dialog>
    );
}

export function DeleteChatConfirmDialog(props: DeleteChatConfirmDialogProps) {
    const deleteChat = useDeleteChat(props.id);

    async function handleSubmit() {
        await deleteChat.mutateAsync();
        props.onDelete();
        props.onOpenChange(false);
    }

    return (
        <Dialog open={props.open} onOpenChange={props.onOpenChange}>
            <DialogContent showCloseButton={false} className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Delete</DialogTitle>
                    <DialogDescription>Are you sure you want to delete this chat? This action cannot be undone.</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button type="submit" variant="destructive" disabled={deleteChat.isPending} onClick={handleSubmit}>
                        Delete
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
