import { useState } from 'react';
import { CircleAlert } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { InputGroup, InputGroupAddon, InputGroupText, InputGroupTextarea } from '@/components/ui/input-group';
import { Button } from '@/components/ui/button';
import { Item, ItemContent, ItemDescription, ItemTitle } from '@/components/ui/item';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAddMemory } from '@/features/memory/hooks';

type AddMemoryDialogProps = {
    open: boolean;
    onOpenChange(open: boolean): void;
};

type ShowExampleDialogProps = {
    open: boolean;
    onOpenChange(open: boolean): void;
};

export function AddMemoryDialog(props: AddMemoryDialogProps) {
    const [content, setContent] = useState('');
    const addMemory = useAddMemory();

    async function handleSubmit() {
        const _content = content.trim();
        if (!_content) return;

        await addMemory.mutateAsync({ content: _content, role: 'user' }).then(function () {
            setContent('');
            props.onOpenChange(false);
        });
    }

    return (
        <Dialog open={props.open} onOpenChange={props.onOpenChange}>
            <DialogContent showCloseButton={false}>
                <DialogHeader>
                    <DialogTitle>Add Memory</DialogTitle>
                    <DialogDescription>What do you want Reference to remember?</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <InputGroup>
                        <InputGroupTextarea
                            placeholder="For example, my name is John and I work as a software engineer."
                            value={content}
                            maxLength={500}
                            className='max-h-56'
                            onChange={(e) => setContent(e.target.value)}
                        />
                        <InputGroupAddon align="block-end">
                            <InputGroupText className="text-muted-foreground text-xs">{content.length} / 500</InputGroupText>
                        </InputGroupAddon>
                    </InputGroup>
                </div>
                {addMemory.error && (
                    <Alert variant="destructive">
                        <CircleAlert />
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>Unable to add new item.</AlertDescription>
                    </Alert>
                )}
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button type="submit" onClick={handleSubmit} disabled={content.trim().length === 0 || addMemory.isPending}>
                        {addMemory.isPending ? 'Adding...' : 'Add'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function ShowExampleDialog({ open, onOpenChange }: ShowExampleDialogProps) {
    const examples = [
        {
            name: 'Personal Information',
            value: 'My name is John. I work as a software engineer at TechCorp.',
        },
        {
            name: 'Preferences',
            value: 'I prefer emails in the morning and I like to work in a quiet environment.',
        },
        {
            name: 'Interests',
            value: "I enjoy hiking on weekends and I'm interested in photography.",
        },
    ];

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent showCloseButton={false}>
                <DialogHeader>
                    <DialogTitle>Memory Examples</DialogTitle>
                    <DialogDescription>Here are some examples of what you can add to your memory:</DialogDescription>
                </DialogHeader>
                <div className="space-y-2 text-sm">
                    {examples.map(function (item, index) {
                        return (
                            <Item variant="outline" key={index}>
                                <ItemContent>
                                    <ItemTitle>{item.name}:</ItemTitle>
                                    <ItemDescription>"{item.value}"</ItemDescription>
                                </ItemContent>
                            </Item>
                        );
                    })}
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline">Close</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
