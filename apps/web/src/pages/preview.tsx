import { useRef } from 'react';
import { v4 as uuid } from 'uuid';
import { Bot } from 'lucide-react';
import { PreviewLayoutContainer } from '@/components/layout-container';
import { PromptField } from '@/components/prompt-field';
import { MessageList } from '@/components/message-list';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyMedia } from '@/components/ui/empty';
import { AssistantMessageAvatar } from '@/components/message-avatar';
import { useMessageActivity } from '@/hooks/message';
import { useChatStore } from '@/store/chat';
import mockMessages from '@/data/messages';

export default function PreviewPage() {
    const chatStore = useChatStore();
    const refChatId = useRef(uuid());
    const { messages, isProcessing, sendMessage } = useMessageActivity(refChatId.current);
    let messageView;

    if (messages.length > 0) {
        messageView = <MessageList messages={messages} />;
    } else {
        messageView = (
            <div className="flex flex-col justify-center w-full h-full">
                <Empty>
                    <EmptyHeader className="flex flex-col items-center text-center">
                        <EmptyMedia variant="icon">
                            <AssistantMessageAvatar model={chatStore.selectedModelId} className="size-12" size={7} />
                        </EmptyMedia>
                        <EmptyTitle className="text-xl font-semibold">How can I help you today?</EmptyTitle>
                        <EmptyDescription>Send a message to start a conversation with the assistant.</EmptyDescription>
                    </EmptyHeader>
                </Empty>
            </div>
        );
    }

    return (
        <PreviewLayoutContainer>
            <main className="grow overflow-y-auto w-full p-4">{messageView}</main>

            <footer className="shrink-0 p-4 border-t bg-transparent">
                <div className="max-w-2xl mx-auto">
                    <PromptField disabled={false} processing={isProcessing} onSend={sendMessage} />
                </div>
            </footer>
        </PreviewLayoutContainer>
    );
}
