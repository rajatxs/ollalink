import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@clerk/clerk-react';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useSyncUser } from '@/hooks/user';

export default function AuthPage() {
    const { isSignedIn, isLoaded } = useAuth();
    const navigate = useNavigate();
    const syncUser = useSyncUser();

    function handleRefresh() {
        window.location.reload();
    }

    useEffect(
        function () {
            if (isLoaded && isSignedIn) {
                syncUser.mutateAsync();
            }
        },
        [isLoaded],
    );

    useEffect(
        function () {
            navigate('/', { replace: true });
        },
        [syncUser.isSuccess],
    );

    if (syncUser.isError) {
        return (
            <div className="flex flex-col w-full h-screen justify-center items-center">
                <Empty>
                    <EmptyHeader>
                        <EmptyTitle>Unable to sign in</EmptyTitle>
                        <EmptyDescription>Reason: {syncUser.error ? syncUser.error.message : 'Something went wrong'}</EmptyDescription>
                    </EmptyHeader>
                    <Button onClick={handleRefresh}>Refresh</Button>
                </Empty>
            </div>
        );
    } else {
        return (
            <div className="flex flex-col w-full h-screen justify-center items-center">
                <Spinner className="size-10 stroke-black dark:stroke-white" />
                <p className="mt-3 text-sm text-black dark:text-white">Signing in...</p>
            </div>
        );
    }
}
