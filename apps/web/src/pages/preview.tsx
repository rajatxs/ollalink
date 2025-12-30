import { useRef } from 'react';
import { PreviewLayoutContainer } from '@/components/layout-container';
import { PromptField } from '@/components/prompt-field';
import { MessageBlock } from '@/features/message/MessageBlock';
import { MessageList } from '@/features/message/MessageList';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyMedia } from '@/components/ui/empty';
import { AssistantMessageAvatar } from '@/components/message-avatar';
import { useAnonymousChatActivity } from '@/features/chat/hooks';
import { getRandomGreetingMessage } from '@/features/message/utils';
import { useChatStore } from '@/features/chat/store';
import type { Message as IMessage } from '@/features/message/types';

export default function PreviewPage() {
    const chatStore = useChatStore();
    const refGreetingMessage = useRef<string>(getRandomGreetingMessage());
    const { messages, status, sendMessage, stop } = useAnonymousChatActivity();
    let contentView;

    if (messages.length > 0) {
        contentView = (
            <MessageList>
                {messages.map(function (message, messageIndex) {
                    const isLastMessage = messageIndex === messages.length - 1;
                    return <MessageBlock key={message.id} loading={isLastMessage && status === 'streaming'} message={message as IMessage} />;
                })}
            </MessageList>
        );
    } else {
        contentView = (
            <div className="flex flex-col justify-center w-full h-full">
                <Empty>
                    <EmptyHeader className="flex flex-col items-center text-center">
                        <EmptyMedia variant="icon">
                            <AssistantMessageAvatar model={chatStore.selectedModelId} className="size-16" iconClassName="size-10" />
                        </EmptyMedia>
                        <EmptyTitle className="mt-3 text-xl font-semibold">{refGreetingMessage.current}</EmptyTitle>
                        <EmptyDescription>Send a message to start a conversation with the assistant.</EmptyDescription>
                    </EmptyHeader>
                </Empty>
            </div>
        );
    }

    return (
        <PreviewLayoutContainer>
            {contentView}

            <footer className="shrink-0 p-4 border-t bg-transparent">
                <div className="max-w-2xl mx-auto">
                    <PromptField processing={status === 'streaming'} onSend={sendMessage} onStop={stop} />
                </div>
            </footer>
        </PreviewLayoutContainer>
    );
}
