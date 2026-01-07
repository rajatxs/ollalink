import { CenterAlignedLayoutContainer } from '@/components/layout-container';
import { ActivitySpinner } from '@/components/activity-spinner';

export function AppLoading() {
    return (
        <CenterAlignedLayoutContainer>
            <ActivitySpinner label="Loading" />
        </CenterAlignedLayoutContainer>
    );
}
