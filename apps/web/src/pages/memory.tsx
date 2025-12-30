import { Fragment, useState } from 'react';
import { clsx } from 'clsx';
import { Plus, Info, CircleMinus, CircleAlert } from 'lucide-react';
import { formatRelative } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from '@/components/ui/item';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { LayoutContainer } from '@/components/layout-container';
import { useMemories, useDeleteMemory } from '@/features/memory/hooks';
import { AddMemoryDialog, ShowExampleDialog } from '@/features/memory/components';

export default function MemoryPage() {
    const { data: memories, isLoading: isMemoriesLoading, isError } = useMemories();
    const deleteMemory = useDeleteMemory();
    const [isAddMemoryOpen, setIsAddMemoryOpen] = useState(false);
    const [isShowExampleOpen, setIsShowExampleOpen] = useState(false);
    const [selectedMemoryId, setSelectedMemoryId] = useState<string | null>(null);

    let contentView: React.ReactNode;

    const toolbarView = (
        <Fragment>
            <Button onClick={() => setIsAddMemoryOpen(true)}>
                <Plus />
                <span>Add</span>
            </Button>
            <Button variant="outline" onClick={() => setIsShowExampleOpen(true)}>
                <Info />
                <span className="hidden sm:inline">Show examples</span>
            </Button>
        </Fragment>
    );

    function handleDelete(memoryId: string) {
        deleteMemory.mutate(memoryId, {
            onSuccess: () => {
                setSelectedMemoryId(null);
            },
        });
    }

    if (isMemoriesLoading) {
        contentView = (
            <div className="flex flex-col gap-3 mt-5">
                {Array(6)
                    .fill(0)
                    .map(function (_, index) {
                        return <Skeleton key={index} className={clsx('w-auto', index % 2 === 0 ? 'h-16' : 'h-10')} />;
                    })}
            </div>
        );
    } else if (isError) {
        contentView = (
            <Alert variant="destructive" className="mt-5">
                <CircleAlert />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>Unable to get memory information.</AlertDescription>
            </Alert>
        );
    } else if (Array.isArray(memories) && memories.length > 0) {
        contentView = (
            <div className="flex flex-col gap-3 mt-5">
                {memories.map(function (memory) {
                    return (
                        <Item variant="outline" key={memory.id}>
                            <ItemContent>
                                <ItemTitle>{memory.content}</ItemTitle>
                                <ItemDescription>{formatRelative(memory.createdAt, new Date())}</ItemDescription>
                            </ItemContent>
                            <ItemActions>
                                <Button variant="outline" size="sm" disabled={deleteMemory.isPending} onClick={() => setSelectedMemoryId(memory.id)}>
                                    <CircleMinus />
                                    <span>Remove</span>
                                </Button>
                            </ItemActions>
                        </Item>
                    );
                })}
            </div>
        );
    } else {
        contentView = (
            <Alert variant="default" className="mt-5">
                <AlertTitle>No memory</AlertTitle>
                <AlertDescription>Press the Add button to add a new memory.</AlertDescription>
            </Alert>
        );
    }

    return (
        <LayoutContainer title="Memory" toolbar={toolbarView}>
            {/* Add memory dialog */}
            <AddMemoryDialog open={isAddMemoryOpen} onOpenChange={setIsAddMemoryOpen} />

            {/* Show example dialog */}
            <ShowExampleDialog open={isShowExampleOpen} onOpenChange={setIsShowExampleOpen} />

            {/* Delete memory confirmation dialog */}
            <AlertDialog open={Boolean(selectedMemoryId)} onOpenChange={(open) => !open && setSelectedMemoryId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>This action cannot be undone. This will permanently remove the memory.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => {
                                if (selectedMemoryId) {
                                    handleDelete(selectedMemoryId);
                                }
                            }}>
                            Remove
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <main className="grow overflow-y-auto px-4">
                <div className="w-full max-w-md md:max-w-lg lg:max-w-xl mx-auto mt-5 md:mt-8">
                    <header>
                        <h1 className="mt-8 scroll-m-20 text-2xl font-semibold tracking-tight">Memory</h1>
                        <p className="mt-2 text-balance sm:text-base text-muted-foreground">Share your life details and preferences for better responses.</p>
                    </header>

                    {contentView}
                </div>
                <br />
                <br />
            </main>
        </LayoutContainer>
    );
}
