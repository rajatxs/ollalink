import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { PromptField } from '@/components/prompt-field';
import { LayoutContainer } from '@/components/layout-container';
import { MessageList } from '@/components/message-list';
import { useChatStore } from '@/store/chat';
import { useChat } from '@/hooks/chat';
import { useMessageActivity } from '@/hooks/message';

export default function Chat() {
    const chatStore = useChatStore();
    const { chatId = '' } = useParams();
    const [isNewChat, setIsNewChat] = useState<boolean>(chatStore.initialPrompt.length > 0);
    const { messages, sendMessage, isProcessing, isChatHistoryLoading } = useMessageActivity(chatId, isNewChat);
    const { data: chat } = useChat(chatId, !isNewChat);

    useEffect(
        function () {
            if (chatStore.initialPrompt.length > 0) {
                setIsNewChat(true);
                sendMessage(chatStore.selectedModelId, chatStore.initialPrompt);
                chatStore.setInitialPrompt('');
            } else {
                setIsNewChat(false);
            }
        },
        [chatId],
    );

    return (
        <LayoutContainer title={chat ? chat.name : 'New chat'}>
            <main className="flex flex-col grow justify-center items-center overflow-y-auto w-full p-4">
                <MessageList loading={isChatHistoryLoading} messages={messages} />
            </main>

            <footer className="shrink-0 p-4 border-t bg-transparent">
                <div className="max-w-2xl mx-auto">
                    <PromptField disabled={false} processing={isProcessing} onSend={sendMessage} />
                </div>
            </footer>
        </LayoutContainer>
    );
}
