import { clsx } from 'clsx';
import { UserRoundPlus, LogIn } from 'lucide-react';
import { SignInButton, SignUpButton, UserButton } from '@clerk/clerk-react';
import { shadcn } from '@clerk/themes';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from '@/components/ui/breadcrumb';
import { ReferenceIcon } from '@/components/icons/reference';

interface ICenterAlignedLayoutContainer {
    children: React.ReactNode;
}

interface IPreviewLayoutContainerProps {
    children: React.ReactNode;
}

interface ILayoutContainerProps {
    title: string;
    toolbar?: React.ReactNode;
    children: React.ReactNode;
}

export function CenterAlignedLayoutContainer(props: ICenterAlignedLayoutContainer): React.ReactNode {
    return <div className="flex flex-row justify-center items-center gap-3 w-full h-full">{props.children}</div>;
}

export function PreviewLayoutContainer(props: IPreviewLayoutContainerProps): React.ReactNode {
    return (
        <div className="flex flex-col h-screen antialiased">
            <header className="shrink-0 z-10 flex w-full h-16 border-b justify-between items-center gap-2 px-3 backdrop-blur-md bg-white/90 dark:bg-black/80">
                <div className="flex items-center gap-2">
                    <Avatar className="size-7 hover:animate-spin">
                        <AvatarFallback className="bg-black dark:bg-white">
                            <ReferenceIcon className="size-6 fill-white dark:fill-black" />
                        </AvatarFallback>
                    </Avatar>
                    <h1 className="text-xl font-bold">Reference</h1>
                </div>
                <div className="flex flex-1 justify-end items-center gap-2">
                    {/* Sign in button */}
                    <SignInButton forceRedirectUrl={'/auth'}>
                        <Button>
                            <LogIn />
                            <span>Sign In</span>
                        </Button>
                    </SignInButton>

                    {/* Sign up button */}
                    <SignUpButton forceRedirectUrl={'/auth'}>
                        <Button variant="outline">
                            <UserRoundPlus />
                            <span className="hidden sm:inline">Create a new account</span>
                        </Button>
                    </SignUpButton>
                </div>
            </header>

            {props.children}
        </div>
    );
}

export function LayoutContainer(props: ILayoutContainerProps): React.ReactNode {
    return (
        <SidebarInset>
            <div className="flex flex-col w-full h-screen antialiased">
                <header className="shrink-0 z-10 flex w-full h-14 border-b justify-between items-center gap-2 px-3 backdrop-blur-md bg-white/90 dark:bg-black/80">
                    <div className="flex items-center gap-2">
                        <SidebarTrigger />

                        <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4 bg-neutral-200 dark:bg-neutral-700" />

                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem>
                                    <BreadcrumbPage className="line-clamp-1">{props.title}</BreadcrumbPage>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>
                    </div>

                    <div className="flex flex-1 justify-end items-center gap-2">
                        {props.toolbar}
                        <Separator
                            orientation="vertical"
                            className={clsx(Boolean(props.toolbar) ? 'inline' : 'hidden', 'mx-2 data-[orientation=vertical]:h-4 bg-neutral-200 dark:bg-neutral-700')}
                        />
                        <Button asChild>
                            <UserButton appearance={{ theme: shadcn }} />
                        </Button>
                    </div>
                </header>

                {props.children}
            </div>
        </SidebarInset>
    );
}
