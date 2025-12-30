import { MessageContent as UIMessageContent, MessageResponse } from '@/components/ai-elements/message';

interface IMessageContentProps {
    content: string;
}

export function TextMessageContent(props: IMessageContentProps) {
    return (
        <UIMessageContent className="text-base">
            <MessageResponse>{props.content}</MessageResponse>
        </UIMessageContent>
    );
}
