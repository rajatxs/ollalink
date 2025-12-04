import { useRef, useEffect } from 'react';
import { MessageBlock } from './message-block';
import type { IMessage } from '@/types/message';

interface IMessageListProps {
    messages: IMessage[];
}

export function MessageList(props: IMessageListProps): React.ReactNode {
    const scrollRef = useRef<HTMLDivElement | null>(null);

    useEffect(
        function () {
            if (scrollRef.current) {
                scrollRef.current.scrollIntoView({ behavior: 'auto' });
            }
        },
        [props.messages],
    );

    return (
        <div className="flex w-full max-w-2xl mx-auto gap-0 flex-col min-h-full">
            {props.messages.map(function (_message) {
                return <MessageBlock key={_message.id} message={_message} />;
            })}
            <div ref={scrollRef} />
            <br />
        </div>
    );
}
