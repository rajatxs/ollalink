import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@clerk/clerk-react';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Button } from '@/components/ui/button';
import { useSyncUser } from '@/features/user/hooks';
import { CenterAlignedLayoutContainer } from '@/components/layout-container';
import { ActivitySpinner } from '@/components/activity-spinner';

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
            <CenterAlignedLayoutContainer>
                <Empty>
                    <EmptyHeader>
                        <EmptyTitle>Unable to sign in</EmptyTitle>
                        <EmptyDescription>Reason: {syncUser.error ? syncUser.error.message : 'Something went wrong'}</EmptyDescription>
                    </EmptyHeader>
                    <Button onClick={handleRefresh}>Refresh</Button>
                </Empty>
            </CenterAlignedLayoutContainer>
        );
    } else {
        return (
            <CenterAlignedLayoutContainer>
                <ActivitySpinner label="Signing in..." />
            </CenterAlignedLayoutContainer>
        );
    }
}
