import { Conversation, ConversationContent, ConversationScrollButton } from '@/components/ai-elements/conversation';

interface IMessageListProps {
    children: React.ReactNode;
}

export function MessageList(props: IMessageListProps): React.ReactNode {
    return (
        <Conversation className="grow overflow-y-auto w-full">
            <ConversationContent className="m-0 w-full gap-5 max-w-2xl mx-auto">{props.children}</ConversationContent>
            <ConversationScrollButton />
        </Conversation>
    );
}
