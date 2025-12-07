import { FileXCorner } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle, EmptyMedia } from '@/components/ui/empty';
import { Button } from '@/components/ui/button';

export default function NotFound() {
    const navigate = useNavigate();

    function handleGoToHome() {
        navigate('/');
    }

    return (
        <div className="flex flex-col w-full h-screen justify-center items-center">
            <Empty>
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <FileXCorner />
                    </EmptyMedia>
                    <EmptyTitle>Not Found</EmptyTitle>
                    <EmptyDescription>The page you're looking for doesn't exist.</EmptyDescription>
                </EmptyHeader>
                <Button onClick={handleGoToHome}>Go to Home</Button>
            </Empty>
        </div>
    );
}
