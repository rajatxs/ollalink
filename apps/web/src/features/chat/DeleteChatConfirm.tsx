import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useDeleteChat } from '@/features/chat/hooks';

type DeleteChatConfirmDialogProps = {
    id: string;
    open: boolean;
    onOpenChange(open: boolean): void;
    onDelete(): void;
};

export function DeleteChatConfirmDialog(props: DeleteChatConfirmDialogProps) {
    const deleteChat = useDeleteChat(props.id);

    async function handleSubmit() {
        await deleteChat.mutateAsync();
        props.onDelete();
        props.onOpenChange(false);
    }

    return (
        <AlertDialog open={props.open} onOpenChange={props.onOpenChange}>
            <AlertDialogContent className="sm:max-w-md">
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete</AlertDialogTitle>
                    <AlertDialogDescription>Are you sure you want to delete this chat? This action cannot be undone.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <Button type="submit" variant="destructive" disabled={deleteChat.isPending} onClick={handleSubmit}>
                        Delete
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
