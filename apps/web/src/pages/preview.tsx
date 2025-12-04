import { useState, useRef } from 'react';
import { v4 as uuid } from 'uuid';
import { Bot } from 'lucide-react';
import { PreviewLayoutContainer } from '@/components/layout-container';
import { PromptField } from '@/components/prompt-field';
import { MessageList } from '@/components/message-list';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyMedia } from '@/components/ui/empty';
import { useStreamChat } from '@/hooks/chat';
import type { IMessage } from '@/types/message';
import mockMessages from '@/data/messages';

export default function PreviewPage() {
    const refChatId = useRef(uuid());
    const streamChat = useStreamChat();
    const [isProcessing, setIsProcessing] = useState(false);
    const [messages, setMessages] = useState<IMessage[]>([]);
    let messageView;

    async function handleSendMessage(model: string, prompt: string) {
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
                    userId: '',
                    chatId: refChatId.current,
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
                    userId: '',
                    chatId: refChatId.current,
                    isDone: false,
                    content: '',
                    tokenCount: 0,
                    createdAt: new Date(),
                },
            ];
        });
        streamChat.mutate({
            chatId: refChatId.current,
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
                    // setMessages((prev) => [...prev, data, { type: 'text', role: 'assistant', content: '' }]);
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

    if (messages.length > 0) {
        messageView = <MessageList messages={messages} />;
    } else {
        messageView = (
            <div className="flex flex-col justify-center w-full h-full">
                <Empty>
                    <EmptyHeader className="flex flex-col items-center text-center">
                        <EmptyMedia variant="icon">
                            <Bot />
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
                    <PromptField disabled={false} processing={isProcessing} onSend={handleSendMessage} />
                </div>
            </footer>
        </PreviewLayoutContainer>
    );
}
