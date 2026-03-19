import { Outlet } from 'react-router';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { PromptInputProvider } from '@/components/ai-elements/prompt-input';

export function PreviewLayout(): React.ReactNode {
    return (
        <PromptInputProvider>
            <div>
                <Outlet />
            </div>
        </PromptInputProvider>
    );
}

export function MainLayout(): React.ReactNode {
    return (
        <SidebarProvider>
            <AppSidebar />
            <PromptInputProvider>
                <Outlet />
            </PromptInputProvider>
        </SidebarProvider>
    );
}
