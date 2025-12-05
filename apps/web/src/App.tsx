import { useEffect, Fragment } from 'react';
import { HashRouter, Routes, Route } from 'react-router';
import { SignedIn, SignedOut, ClerkLoaded, ClerkLoading } from '@clerk/clerk-react';
import { useSystemScheme } from '@/hooks/theme';
import { PreviewLayout, MainLayout } from '@/components/layouts';
import { AppLoading } from '@/components/app-loading';
import HomePage from './pages/home';
import PreviewPage from './pages/preview';
import ChatPage from './pages/chat';
import ChatsPage from './pages/chats';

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
                    <HashRouter>
                        <Routes>
                            <Route path="/" element={<MainLayout />}>
                                <Route index element={<HomePage />} />
                                <Route path="/chats" element={<ChatsPage />} />
                                <Route path="/chat/:chatId" element={<ChatPage />} />
                            </Route>
                        </Routes>
                    </HashRouter>
                </SignedIn>
                <SignedOut>
                    <HashRouter>
                        <Routes>
                            <Route path="/" element={<PreviewLayout />}>
                                <Route index element={<PreviewPage />} />
                            </Route>
                        </Routes>
                    </HashRouter>
                </SignedOut>
            </ClerkLoaded>
        </Fragment>
    );
}
