import { useRef } from 'react';
import { useNavigate } from 'react-router';
import { LayoutContainer } from '@/components/layout-container';
import { PromptField } from '@/components/prompt-field';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyMedia } from '@/components/ui/empty';
import { AssistantMessageAvatar } from '@/components/message-avatar';
import { getRandomGreetingMessage } from '@/lib/random';
import { getChatNameFromInitialPrompt } from '@/lib/message';
import { useChatStore } from '@/store/chat';
import { useCreateChat } from '@/hooks/chat';

export default function Home() {
    const navigate = useNavigate();
    const chatStore = useChatStore();
    const createChat = useCreateChat();
    const refGreetingMessage = useRef<string>(getRandomGreetingMessage());

    async function handleSendMessage(model: string, prompt: string) {
        try {
            chatStore.setInitialPrompt(prompt);
            const chatName = getChatNameFromInitialPrompt(prompt);
            const chat = await createChat.mutateAsync(chatName);
            navigate(`/chat/${chat.id}`);
        } catch (error) {
            console.error(error);
        }
    }

    return (
        <LayoutContainer title="New chat">
            <main className="flex flex-col grow justify-center items-center overflow-y-auto w-full p-4">
                <Empty>
                    <EmptyHeader className="flex flex-col items-center text-center">
                        <EmptyMedia variant="default">
                            <AssistantMessageAvatar model={chatStore.selectedModelId} className="size-16" iconClassName="size-10" />
                        </EmptyMedia>
                        <EmptyTitle className="text-xl font-semibold">{refGreetingMessage.current}</EmptyTitle>
                        <EmptyDescription>Send a message to start a conversation with the assistant.</EmptyDescription>
                    </EmptyHeader>
                </Empty>
            </main>
            <footer className="shrink-0 p-4 border-t bg-transparent">
                <div className="max-w-2xl mx-auto">
                    <PromptField disabled={createChat.isPending} processing={createChat.isPending} onSend={handleSendMessage} />
                </div>
            </footer>
        </LayoutContainer>
    );
}
