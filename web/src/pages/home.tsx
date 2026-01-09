import { useRef } from 'react';
import { useNavigate } from 'react-router';
import { Sparkles, Telescope, Code, BookOpenText } from 'lucide-react';
import { LayoutContainer } from '@/components/layout-container';
import { ChatInput } from '@/features/chat/ChatPrompt';
import { Button } from '@/components/ui/button';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyMedia } from '@/components/ui/empty';
import { AssistantMessageAvatar } from '@/components/message-avatar';
import { getRandomGreetingMessage } from '@/features/message/utils';
import { useChatStore } from '@/features/chat/store';
import { useCreateChat } from '@/features/chat/hooks';
import type { IChatSubmitData } from '@/features/chat/types';

export default function Home() {
    const navigate = useNavigate();
    const chatStore = useChatStore();
    const createChat = useCreateChat();
    const refGreetingMessage = useRef<string>(getRandomGreetingMessage());

    async function handleSendMessage(data: IChatSubmitData) {
        try {
            chatStore.setInitialChatSubmitData(data);
            const chat = await createChat.mutateAsync({ prompt: data.text });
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

                        {/* TODO: Enable suggestions later */}
                        <div className="hidden flex-row gap-3 mt-3">
                            <Button variant="outline">
                                <Sparkles />
                                <span>Create</span>
                            </Button>
                            <Button variant="outline">
                                <Telescope />
                                <span>Explore</span>
                            </Button>
                            <Button variant="outline">
                                <Code />
                                <span>Code</span>
                            </Button>
                            <Button variant="outline">
                                <BookOpenText />
                                <span>Learn</span>
                            </Button>
                        </div>
                    </EmptyHeader>
                </Empty>
            </main>
            <footer className="shrink-0 p-4 border-t bg-transparent">
                <div className="max-w-2xl mx-auto">
                    <ChatInput status={'ready'} onSubmit={handleSendMessage} onStop={function () {}} />
                </div>
            </footer>
        </LayoutContainer>
    );
}
