import { useEffect, useState } from 'react';
import { Lock, Earth, Copy, Check, Link } from 'lucide-react';
import { useCopyToClipboard } from '@uidotdev/usehooks';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText } from '@/components/ui/input-group';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Field, FieldDescription, FieldGroup, FieldContent, FieldTitle, FieldLabel, FieldSet } from '@/components/ui/field';
import { useUpdateChat, useDeleteChat, useUpdateChatScope } from '@/hooks/chat';

type ShareChatDialogContentProps = {
    id: string;
    isPublic: boolean;
    open: boolean;
    onOpenChange(open: boolean): void;
};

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

export function ShareChatDialogContent(props: ShareChatDialogContentProps) {
    const [, copyToClipboard] = useCopyToClipboard();
    const updateChatScope = useUpdateChatScope(props.id);
    const sharedLink = `${window.location.origin}/shared/${props.id}`;
    const [scope, setScope] = useState<'private' | 'public'>('private');
    const [isCopied, setIsCopied] = useState<boolean>(false);

    async function handleCopy() {
        copyToClipboard(sharedLink);
        setIsCopied(true);
    }

    async function handleScopeChange(value: 'private' | 'public') {
        setScope(value);
        updateChatScope.mutate({ isPublic: value === 'public' });
    }

    useEffect(
        function () {
            if (props.isPublic) {
                setScope('public');
            } else {
                setScope('private');
            }
        },
        [props.isPublic],
    );

    useEffect(
        function () {
            if (isCopied) {
                setTimeout(function () {
                    setIsCopied(false);
                }, 5000);
            }
        },
        [isCopied],
    );

    return (
        <Dialog open={props.open} onOpenChange={props.onOpenChange}>
            <DialogContent showCloseButton={false} className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Share</DialogTitle>
                    <DialogDescription>Share this chat with others.</DialogDescription>
                </DialogHeader>

                <FieldSet className="w-full max-w-md">
                    <FieldGroup>
                        <FieldSet>
                            <RadioGroup
                                value={scope}
                                disabled={updateChatScope.isPending}
                                className={updateChatScope.isPending ? 'opacity-60' : 'opacity-100'}
                                onValueChange={handleScopeChange}>
                                <FieldLabel htmlFor="private">
                                    <Field orientation="horizontal">
                                        <Lock className="size-5" />
                                        <FieldContent>
                                            <FieldTitle>Private</FieldTitle>
                                            <FieldDescription>Only you have access</FieldDescription>
                                        </FieldContent>
                                        <RadioGroupItem value="private" id="private" aria-label="Private" />
                                    </Field>
                                </FieldLabel>
                                <FieldLabel htmlFor="public">
                                    <Field orientation="horizontal">
                                        <Earth className="size-5" />
                                        <FieldContent>
                                            <FieldTitle>Public</FieldTitle>
                                            <FieldDescription>Anyone with the link can access</FieldDescription>
                                        </FieldContent>
                                        <RadioGroupItem value="public" id="public" aria-label="Public" />
                                    </Field>
                                </FieldLabel>
                            </RadioGroup>
                        </FieldSet>
                    </FieldGroup>
                </FieldSet>

                {scope === 'public' && (
                    <InputGroup>
                        <InputGroupAddon>
                            <InputGroupText>
                                <Link />
                            </InputGroupText>
                        </InputGroupAddon>
                        <InputGroupInput placeholder="Public link" value={sharedLink} readOnly />
                        <InputGroupAddon align="inline-end">
                            <InputGroupButton aria-label="Copy" title="Copy" size="icon-xs" disabled={isCopied} onClick={handleCopy}>
                                {isCopied ? <Check /> : <Copy />}
                            </InputGroupButton>
                        </InputGroupAddon>
                    </InputGroup>
                )}

                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline">Close</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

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
            <DialogContent showCloseButton={false} className="sm:max-w-md">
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
