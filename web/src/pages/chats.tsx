import { useState, useEffect } from 'react';
import { Search, MessageCircle } from 'lucide-react';
import { formatRelative } from 'date-fns';
import { NavLink } from 'react-router';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupButton } from '@/components/ui/input-group';
import { LayoutContainer } from '@/components/layout-container';
import { useChatSearch } from '@/features/chat/hooks';

export default function Chats() {
    const [limit, setLimit] = useState<number>(20);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const { data: chats = [], isLoading, refetch: refetchChats } = useChatSearch(searchQuery, limit);
    let contentView: React.ReactNode;

    function handleLoadMore() {
        setLimit(function (prev) {
            return prev + 20;
        });
    }

    function handleSearchAction() {
        refetchChats();
    }

    if (isLoading) {
        contentView = Array(5)
            .fill(0)
            .map(function (val, index) {
                return (
                    <div key={index} className="flex gap-3 h-18 items-center px-4">
                        <MessageCircle className="size-4 opacity-25" />
                        <div>
                            <Skeleton className="w-xs h-4 bg-neutral-100 dark:bg-neutral-800" />
                            <Skeleton className="w-24 mt-2 h-3 dark:bg-neutral-900" />
                        </div>
                    </div>
                );
            });
    } else if (Array.isArray(chats) && chats.length > 0) {
        contentView = chats.map(function (chat) {
            return (
                <NavLink to={`/chat/${chat.id}`} key={chat.id} className="flex gap-3 h-18 items-center px-4 hover:bg-neutral-50 dark:hover:bg-neutral-900">
                    <MessageCircle className="size-4" />
                    <div>
                        <div>{chat.name}</div>
                        <small className="text-muted-foreground">{formatRelative(chat.createdAt, new Date())}</small>
                    </div>
                </NavLink>
            );
        });
    }

    useEffect(
        function () {
            refetchChats();
        },
        [limit],
    );

    return (
        <LayoutContainer title="Chats">
            <main className="grow overflow-y-auto px-2">
                <div className="w-full max-w-md md:max-w-lg lg:max-w-xl mx-auto mt-10">
                    <div>
                        <InputGroup>
                            <InputGroupInput placeholder="Search chats..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                            <InputGroupAddon>
                                <Search />
                            </InputGroupAddon>
                            <InputGroupAddon align="inline-end">
                                <InputGroupButton variant="secondary" disabled={searchQuery.length < 1} onClick={handleSearchAction}>
                                    Search
                                </InputGroupButton>
                            </InputGroupAddon>
                        </InputGroup>
                    </div>
                    <div className="flex flex-col gap-0 mt-5 divide-y border rounded-md overflow-hidden">{contentView}</div>

                    <div className="flex mt-5 justify-center">
                        <Button variant="secondary" disabled={(chats || []).length < limit} onClick={handleLoadMore}>
                            Load more chats
                        </Button>
                    </div>

                    <br />
                    <br />
                </div>
            </main>
        </LayoutContainer>
    );
}
