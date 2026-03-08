/**
 * AppSidebar component that provides the main navigation and chat history sidebar.
 * @author Rajat Sharma
 * @version 1.0.0
 */

import { useMemo } from 'react';
import { NavLink } from 'react-router';
import { Search, SquarePen, Menu, Pin } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
import { ReferenceIcon } from '@/components/icons/reference';
import { useChats } from '@/features/chat/hooks';
import type { IChat } from '@/features/chat/types';

// Navigation item type
type NavItem = {
    key: string;
    label: string;
    path: string;
    icon: React.ForwardRefExoticComponent<any>;
};

// Navigation items
const navItems: NavItem[] = [
    {
        key: 'new_chat',
        label: 'New chat',
        path: '/',
        icon: SquarePen,
    },
    {
        key: 'search',
        label: 'Search',
        path: '/chats',
        icon: Search,
    },
    {
        key: 'memory',
        label: 'Memory',
        path: '/memory',
        icon: Menu,
    },
];

// Chat menu item component
function ChatMenuItem({ chat }: { chat: IChat }) {
    return (
        <SidebarMenuItem key={chat.id} title={chat.name}>
            <NavLink to={`/chat/${chat.id}`}>
                {function (navProps) {
                    return (
                        <SidebarMenuButton isActive={navProps.isActive}>
                            {chat.isPinned ? <Pin /> : null}
                            <span>{chat.name}</span>
                        </SidebarMenuButton>
                    );
                }}
            </NavLink>
        </SidebarMenuItem>
    );
}

// AppSidebar component
export function AppSidebar() {
    const { data: chats, isLoading } = useChats();
    let pinnedChatsView: React.ReactNode;
    let recentChatsView: React.ReactNode;

    // Separate pinned and recent chats
    const { recentChats, pinnedChats } = useMemo(
        function () {
            const pinned: IChat[] = [];
            const recent: IChat[] = [];

            if (Array.isArray(chats) && chats.length > 0) {
                // Sort chats by last message at timestamp
                chats.sort(function (a, b) {
                    return new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime();
                });

                // Separate pinned and recent chats
                for (const chat of chats) {
                    if (chat.isPinned) {
                        pinned.push(chat);
                    } else {
                        recent.push(chat);
                    }
                }
            }

            return {
                pinnedChats: pinned,
                recentChats: recent,
            };
        },
        [chats],
    );

    // Render loading state
    if (isLoading) {
        const list = Array(10)
            .fill(0)
            .map(function (val, index) {
                return (
                    <SidebarMenuButton key={index} disabled>
                        <Skeleton key={index} className="w-full h-3 bg-neutral-200 dark:bg-neutral-800" />
                    </SidebarMenuButton>
                );
            });
        recentChatsView = <div className="flex flex-col gap-2">{list}</div>;
    } else if (Array.isArray(chats) && chats.length > 0) {
        // Render pinned chats if any
        if (pinnedChats.length > 0) {
            const listView = pinnedChats.map((_chat) => <ChatMenuItem chat={_chat} />);

            pinnedChatsView = (
                <SidebarGroup>
                    <SidebarGroupLabel>Pinned chats</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>{listView}</SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            );
        }

        recentChatsView = recentChats.map((_chat) => <ChatMenuItem chat={_chat} />);
    } else {
        recentChatsView = (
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
                        <Avatar className="size-6 hover:animate-spin">
                            <AvatarFallback className="bg-black dark:bg-white">
                                <ReferenceIcon className="size-5 fill-white dark:fill-black" />
                            </AvatarFallback>
                        </Avatar>
                        <h1 className="text-lg font-semibold">Reference</h1>
                    </div>
                </div>

                {/* Navigation */}
                <SidebarMenu>
                    {navItems.map(function (item) {
                        return (
                            <SidebarMenuItem key={item.key}>
                                <NavLink to={item.path}>
                                    {function (navProps) {
                                        return (
                                            <SidebarMenuButton isActive={navProps.isActive}>
                                                <item.icon />
                                                <span>{item.label}</span>
                                            </SidebarMenuButton>
                                        );
                                    }}
                                </NavLink>
                            </SidebarMenuItem>
                        );
                    })}
                </SidebarMenu>
            </SidebarHeader>

            {/* Chat list */}
            <SidebarContent>
                {pinnedChatsView}

                {/* Recent chats */}
                <SidebarGroup>
                    <SidebarGroupLabel>Recent chats</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>{recentChatsView}</SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarRail />
        </Sidebar>
    );
}
