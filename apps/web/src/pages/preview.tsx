import { useRef, useState } from 'react';
import { PreviewLayoutContainer } from '@/components/layout-container';
import { PromptField } from '@/components/prompt-field';
import { MessageList } from '@/components/message-list';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyMedia } from '@/components/ui/empty';
import { AssistantMessageAvatar } from '@/components/message-avatar';
import { useMessageActivity } from '@/hooks/message';
import { useCreateChat } from '@/hooks/chat';
import { getRandomGreetingMessage } from '@/lib/random';
import { useChatStore } from '@/store/chat';

export default function PreviewPage() {
    const chatStore = useChatStore();
    const [chatId, setChatId] = useState<string>('');
    const createChat = useCreateChat();
    const refGreetingMessage = useRef<string>(getRandomGreetingMessage());
    const { messages, isProcessing, sendMessage } = useMessageActivity(chatId, true);
    let messageView;

    /** Sends a message to the assistant */
    async function handleSendMessage(model: string, prompt: string) {
        let _chatId = chatId;

        try {
            if (_chatId.length === 0) {
                // Create a new chat
                const newChat = await createChat.mutateAsync({
                    content: prompt,
                });

                if (newChat && newChat.id) {
                    _chatId = newChat.id;
                    setChatId(newChat.id);
                } else {
                    _chatId = '';
                }
            }

            await sendMessage(model, prompt, _chatId);
        } catch (error) {
            console.error(error);
        }
    }

    if (messages.length > 0) {
        messageView = <MessageList messages={messages} />;
    } else {
        messageView = (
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
            <main className="grow overflow-y-auto w-full p-4">{messageView}</main>

            <footer className="shrink-0 p-4 border-t bg-transparent">
                <div className="max-w-2xl mx-auto">
                    <PromptField processing={isProcessing} onSend={handleSendMessage} />
                </div>
            </footer>
        </PreviewLayoutContainer>
    );
}
