import { NavLink } from 'react-router';
import { Plus, Search, MessageCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Sidebar,
    SidebarContent,
    SidebarHeader,
    SidebarRail,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
} from '@/components/ui/sidebar';
import { Empty, EmptyHeader, EmptyDescription } from '@/components/ui/empty';
import { useChats } from '@/hooks/chat';

export function AppSidebar() {
    const { data: chats, isLoading } = useChats();
    let contentView: React.ReactNode;

    if (isLoading) {
        const list = Array(10)
            .fill(0)
            .map(function (val, index) {
                return (
                    <SidebarMenuButton key={index} disabled>
                        <MessageCircle className="stroke-neutral-200 dark:stroke-neutral-700" />
                        <Skeleton key={index} className="w-full h-3 bg-neutral-200 dark:bg-neutral-800" />
                    </SidebarMenuButton>
                );
            });
        contentView = <div className="flex flex-col gap-2">{list}</div>;
    } else if (Array.isArray(chats) && chats.length > 0) {
        contentView = chats.map((chat) => (
            <SidebarMenuItem key={chat.id} title={chat.name}>
                <NavLink to={`/chat/${chat.id}`}>
                    <SidebarMenuButton isActive={false}>
                        <MessageCircle />
                        <span>{chat.name}</span>
                    </SidebarMenuButton>
                </NavLink>
            </SidebarMenuItem>
        ));
    } else {
        contentView = (
            <Empty>
                <EmptyHeader>
                    <EmptyDescription>No chats</EmptyDescription>
                </EmptyHeader>
            </Empty>
        );
    }

    return (
        <Sidebar variant="sidebar">
            <SidebarHeader>
                <div className="p-2">
                    <div className="flex items-center gap-2">
                        <img src="/favicon.svg" className="size-6" />
                        <h1 className="text-lg font-semibold">Reference</h1>
                    </div>
                </div>

                {/* Navigation */}
                <SidebarMenu>
                    <SidebarMenuItem>
                        <NavLink to="/">
                            <SidebarMenuButton isActive={false}>
                                <Plus />
                                <span>New chat</span>
                            </SidebarMenuButton>
                        </NavLink>
                    </SidebarMenuItem>
                </SidebarMenu>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <NavLink to="/chats">
                            <SidebarMenuButton isActive={false}>
                                <Search />
                                <span>Search</span>
                            </SidebarMenuButton>
                        </NavLink>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            {/* Chat list */}
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Chats</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>{contentView}</SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarRail />
        </Sidebar>
    );
}
