import { NavLink } from 'react-router';
import { Plus, Search, MessageCircle } from 'lucide-react';
import { Sidebar, SidebarContent, SidebarHeader, SidebarRail, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { useChats } from '@/hooks/chat';

export function AppSidebar() {
    const { data: chats = [], isLoading } = useChats();

    return (
        <Sidebar variant="sidebar">
            <SidebarHeader>
                <div className="p-2">
                    <div className="flex items-center gap-2">
                        <span className="text-lg font-semibold">Ollalink</span>
                    </div>
                </div>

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
                        <NavLink to="/search">
                            <SidebarMenuButton isActive={false}>
                                <Search />
                                <span>Search</span>
                            </SidebarMenuButton>
                        </NavLink>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="p-2">
                {chats.map((chat) => (
                    <SidebarMenuItem key={chat.id}>
                        <NavLink to={`/chat/${chat.id}`}>
                            <SidebarMenuButton isActive={false}>
                                <MessageCircle />
                                <span>{chat.name}</span>
                            </SidebarMenuButton>
                        </NavLink>
                    </SidebarMenuItem>
                ))}
            </SidebarContent>

            <SidebarRail />
        </Sidebar>
    );
}
