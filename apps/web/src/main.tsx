import { createRoot } from 'react-dom/client';
import { ClerkProvider } from '@clerk/clerk-react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import config from '@/lib/config';
import './index.css';
import App from './App.jsx';

const queryClient = new QueryClient();

if (!config.clerkPublishableKey) {
    throw new Error('Missing Clerk Publishable Key');
}

createRoot(document.getElementById('root')!).render(
    <ClerkProvider publishableKey={config.clerkPublishableKey}>
        <QueryClientProvider client={queryClient}>
            <App />
        </QueryClientProvider>
    </ClerkProvider>,
);
