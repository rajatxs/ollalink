import { useRef } from 'react';
import { z } from 'zod';
import { v4 as uuid } from 'uuid';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { PreviewLayoutContainer } from '@/components/layout-container';
import { PromptField } from '@/components/prompt-field';
import { MessageList } from '@/features/message/MessageList';
import { MessageBlock } from '@/features/message/MessageBlock';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyMedia } from '@/components/ui/empty';
import { AssistantMessageAvatar } from '@/components/message-avatar';
import { useCreateChat } from '@/hooks/chat';
import config from '@/lib/config';
import { getRandomGreetingMessage } from '@/lib/random';
import { useChatStore } from '@/store/chat';
import type { Message } from '@/features/message/types';

export default function PreviewPage() {
    const chatStore = useChatStore();
    const refChatId = useRef<string>('');
    const createChat = useCreateChat();
    const refGreetingMessage = useRef<string>(getRandomGreetingMessage());
    const { messages, sendMessage } = useChat({
        id: 'chat:000-001',
        messages: [],
        generateId() {
            return uuid();
        },
        messageMetadataSchema: z.object({
            modelId: z.string().default(chatStore.selectedModelId),
            tokenCount: z.number().default(0),
            createdAt: z.string().default(new Date().toISOString()),
        }),

        transport: new DefaultChatTransport({
            // only send the last message to the server:
            prepareSendMessagesRequest({ id, messages }) {
                const lastMessage = messages[messages.length - 1];
                console.log('lastMessage:', JSON.stringify(lastMessage, null, 3));
                return {
                    api: `${config.serverUrl}/api/v1/chat/${refChatId.current}/messages`,
                    headers: { 'X-Request-Id': 'req:000-001' },
                    body: {
                        message: lastMessage,
                    },
                };
            },
        }),
    });
    let messageView;

    /** Sends a message to the assistant */
    async function handleSendMessage(model: string, prompt: string) {
        try {
            if (refChatId.current.length === 0) {
                // Create a new chat
                const newChat = await createChat.mutateAsync({ prompt });

                if (newChat && newChat.id) {
                    refChatId.current = newChat.id;
                } else {
                    refChatId.current = '';
                }
            }

            await sendMessage({
                text: prompt,
                metadata: {
                    modelId: model,
                    tokenCount: 0,
                    createdAt: new Date(),
                },
            });
        } catch (error) {
            console.error(error);
        }
    }

    if (messages.length > 0) {
        messageView = (
            <MessageList loading={false}>
                {messages.map(function (message) {
                    return <MessageBlock key={message.id} loading={false} message={message as Message} />;
                })}
            </MessageList>
        );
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
                    <PromptField processing={false} onSend={handleSendMessage} />
                </div>
            </footer>
        </PreviewLayoutContainer>
    );
}
