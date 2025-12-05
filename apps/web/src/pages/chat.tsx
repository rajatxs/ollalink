import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { useAuth } from '@clerk/clerk-react';
import { v4 as uuid } from 'uuid';
import { PromptField } from '@/components/prompt-field';
import { LayoutContainer } from '@/components/layout-container';
import { MessageList } from '@/components/message-list';
import { useChatStore } from '@/store/chat';
import { useChat, useStreamChat } from '@/hooks/chat';
import { useMessagesByChatId } from '@/hooks/message';
import type { IMessage } from '@/types/message';

export default function Chat() {
    const chatStore = useChatStore();
    const streamChat = useStreamChat();
    const { userId = '' } = useAuth();
    const { chatId = '' } = useParams();
    const [isProcessing, setIsProcessing] = useState(false);
    const isNewChat = chatStore.initialPrompt.length > 0
    const { data: chat, isLoading: isChatLoading } = useChat(chatId, true);
    const { data: messageCache, isLoading: isMessagesLoading } = useMessagesByChatId(chatId, !isNewChat);
    const [messages, setMessages] = useState<IMessage[]>([]);

    function sendMessage(model: string, prompt: string) {
        const userMessageId = uuid();
        const assistantMessageId = uuid();

        setIsProcessing(true);

        setMessages(function (prev) {
            return [
                ...prev,
                {
                    id: userMessageId,
                    type: 'text',
                    role: 'user',
                    modelId: model,
                    userId: userId || '',
                    chatId,
                    isDone: true,
                    content: prompt,
                    tokenCount: 0,
                    createdAt: new Date(),
                },
                {
                    id: assistantMessageId,
                    type: 'text',
                    role: 'assistant',
                    modelId: model,
                    userId: userId || '',
                    chatId,
                    isDone: false,
                    content: '',
                    tokenCount: 0,
                    createdAt: new Date(),
                },
            ];
        });

        streamChat.mutate({
            chatId,
            model,
            content: prompt,
            onChunk(chunk) {
                const chunkType = chunk.type || 'test';
                const data = chunk.data || {};

                if (chunkType === 'user_message') {
                    // Replace local user message with new data
                    setMessages(function (prev) {
                        return prev.map((msg) => (msg.id === userMessageId ? data : msg));
                    });
                } else if (chunkType === 'response_chunk') {
                    const content = data.content || '';

                    if (data.isDone) {
                        setMessages((prev) => {
                            const updated = [...prev];
                            const lastIndex = updated.length - 1;
                            updated[lastIndex] = {
                                ...updated[lastIndex],
                                isDone: true,
                            };
                            return updated;
                        });
                    } else {
                        setMessages((prev) => {
                            const updated = [...prev];
                            const lastIndex = updated.length - 1;
                            updated[lastIndex] = {
                                ...updated[lastIndex],
                                content: updated[lastIndex].content + content,
                            };
                            return updated;
                        });
                    }
                } else if (chunkType === 'response_complete') {
                    setIsProcessing(false);
                    // Update the assistant message with complete data
                    setMessages((prev) => {
                        return prev.map((msg) => (msg.id === assistantMessageId ? data : msg));
                    });
                }
            },
        });
    }

    useEffect(function () {
        if (chatStore.initialPrompt.length > 0) {
            sendMessage(chatStore.selectedModelId, chatStore.initialPrompt);
            chatStore.setInitialPrompt('');
        } else {
        }

        console.log('chat', chat);
        console.log('messageCache', messageCache);
        
        console.log({ chatId, userId });
    }, []);
    console.log('isNewChat', isNewChat);

    useEffect(
        function () {
            if (Array.isArray(messageCache) && messageCache.length > 0) {
                setMessages(messageCache);
                console.log('updated messages', messageCache);
            }
        },
        [messageCache],
    );

    return (
        <LayoutContainer title={chat ? chat.name : 'New chat'}>
            <main className="flex flex-col grow justify-center items-center overflow-y-auto w-full p-4">
                <MessageList loading={isMessagesLoading} messages={messages} />
            </main>

            <footer className="shrink-0 p-4 border-t bg-transparent">
                <div className="max-w-2xl mx-auto">
                    <PromptField disabled={false} processing={isProcessing} onSend={sendMessage} />
                </div>
            </footer>
        </LayoutContainer>
    );
}
