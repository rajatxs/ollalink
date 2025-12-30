import { useEffect, Fragment } from 'react';
import { Routes, BrowserRouter, Route } from 'react-router';
import { SignedIn, SignedOut, ClerkLoaded, ClerkLoading } from '@clerk/clerk-react';
import { useSystemScheme } from '@/features/global/hooks';
import { Toaster } from '@/components/ui/sonner';
import { PreviewLayout, MainLayout } from '@/components/layouts';
import { AppLoading } from '@/components/app-loading';
import { PWAHandler } from '@/components/pwa-loader';
import HomePage from './pages/home';
import PreviewPage from './pages/preview';
import AuthPage from './pages/auth';
import ChatPage from './pages/chat';
import ChatsPage from './pages/chats';
import SharedPage from './pages/shared';
import MemoryPage from './pages/memory';
import NotFoundPage from './pages/404';

export default function App() {
    const theme = useSystemScheme();

    useEffect(
        function () {
            if (theme === 'dark') {
                document.documentElement.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
            }
        },
        [theme],
    );

    return (
        <Fragment>
            <ClerkLoading>
                <AppLoading />
            </ClerkLoading>
            <ClerkLoaded>
                <SignedIn>
                    <BrowserRouter>
                        <Routes>
                            <Route path="/auth" element={<AuthPage />} />
                            <Route path="/" element={<MainLayout />}>
                                <Route index element={<HomePage />} />
                                <Route path="/chats" element={<ChatsPage />} />
                                <Route path="/chat/:chatId" element={<ChatPage />} />
                                <Route path="/memory" element={<MemoryPage />} />
                                <Route path="/shared/:chatId" element={<SharedPage />} />
                            </Route>
                            <Route path="*" element={<NotFoundPage />} />
                        </Routes>
                    </BrowserRouter>
                </SignedIn>
                <SignedOut>
                    <BrowserRouter>
                        <Routes>
                            <Route path="/" element={<PreviewLayout />}>
                                <Route index element={<PreviewPage />} />
                                <Route path="/shared/:chatId" element={<SharedPage />} />
                            </Route>
                            <Route path="*" element={<NotFoundPage />} />
                        </Routes>
                    </BrowserRouter>
                </SignedOut>
            </ClerkLoaded>
            <Toaster position="top-center" />
            <PWAHandler />
        </Fragment>
    );
}
