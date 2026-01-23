import { Fragment } from 'react';
import { useParams, useNavigate } from 'react-router';
import { MessageCircleX } from 'lucide-react';
import { SignedIn, SignedOut } from '@clerk/clerk-react';
import { LayoutContainer, PreviewLayoutContainer } from '@/components/layout-container';
import { useSharedChat } from '@/features/chat/hooks';
import { MessageList } from '@/features/message/MessageList';
import { MessageBlock, MessageBlockSkeleton } from '@/features/message/MessageBlock';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent, EmptyMedia } from '@/components/ui/empty';
import { Button } from '@/components/ui/button';

export default function SharedPage() {
    const navigate = useNavigate();
    const { chatId = '' } = useParams();
    const { data: chat, isLoading: isChatLoading } = useSharedChat(chatId);
    const messages = chat ? chat.messages : [];
    let contentView: React.ReactNode;

    if (isChatLoading) {
        contentView = (
            <Fragment>
                <main className="flex flex-col grow justify-center items-center overflow-y-auto w-full p-4">
                    <MessageList streaming={false}>
                        <MessageBlockSkeleton role="user" />
                        <MessageBlockSkeleton role="assistant" />
                        <MessageBlockSkeleton role="user" />
                        <MessageBlockSkeleton role="assistant" />
                        <MessageBlockSkeleton role="user" />
                        <MessageBlockSkeleton role="assistant" />
                    </MessageList>
                </main>
                <footer className="shrink-0 p-4 border-t bg-transparent">
                    <div className="max-w-2xl mx-auto">
                        <Alert className="text-center">
                            <AlertTitle>Loading messages</AlertTitle>
                        </Alert>
                    </div>
                </footer>
            </Fragment>
        );
    } else if (chat) {
        contentView = (
            <Fragment>
                <MessageList streaming={false}>
                    {messages.map(function (message) {
                        return <MessageBlock key={message.id} loading={false} message={message} />;
                    })}
                </MessageList>
                <footer className="shrink-0 p-4 border-t bg-transparent">
                    <div className="max-w-2xl mx-auto">
                        <Alert variant="default" className="text-center">
                            <AlertTitle>You're viewing a non-editable public chat.</AlertTitle>
                        </Alert>
                    </div>
                </footer>
            </Fragment>
        );
    } else {
        contentView = (
            <Empty>
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <MessageCircleX />
                    </EmptyMedia>
                    <EmptyTitle>Chat not found</EmptyTitle>
                    <EmptyDescription>The shared chat you are looking for does not exist or has been deleted.</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                    <Button onClick={() => navigate('/')}>Start a new chat</Button>
                </EmptyContent>
            </Empty>
        );
    }

    return (
        <Fragment>
            <SignedIn>
                <LayoutContainer title={chat ? `Shared chat - ${chat.name}` : 'Shared chat'}>{contentView}</LayoutContainer>
            </SignedIn>
            <SignedOut>
                <PreviewLayoutContainer>{contentView}</PreviewLayoutContainer>
            </SignedOut>
        </Fragment>
    );
}
