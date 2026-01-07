import { useEffect, useState } from 'react';
import { Lock, Earth, Copy, Check, Link } from 'lucide-react';
import { useCopyToClipboard } from '@uidotdev/usehooks';
import { Button } from '@/components/ui/button';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText } from '@/components/ui/input-group';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Field, FieldDescription, FieldGroup, FieldContent, FieldTitle, FieldLabel, FieldSet } from '@/components/ui/field';
import { useUpdateChatScope } from '@/features/chat/hooks';

type ShareChatDialogProps = {
    id: string;
    isPublic: boolean;
    open: boolean;
    onOpenChange(open: boolean): void;
};

export function ShareChatDialog(props: ShareChatDialogProps) {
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
