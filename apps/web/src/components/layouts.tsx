import { Outlet } from 'react-router';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';

export function PreviewLayout(): React.ReactNode {
    return (
        <div>
            <Outlet />
        </div>
    );
}

export function MainLayout(): React.ReactNode {
    return (
        <SidebarProvider>
            <AppSidebar />
            <Outlet />
        </SidebarProvider>
    );
}
