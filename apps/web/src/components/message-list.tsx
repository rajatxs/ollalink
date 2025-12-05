import { useRef, useEffect } from 'react';
import { clsx } from 'clsx';
import { MessageBlock } from './message-block';
import { Skeleton } from './ui/skeleton';
import type { IMessage } from '@/types/message';

interface IMessageListProps {
    loading?: boolean;
    messages: IMessage[];
}

export function MessageList(props: IMessageListProps): React.ReactNode {
    const scrollRef = useRef<HTMLDivElement | null>(null);
    let contentView: React.ReactNode;

    if (props.loading) {
        contentView = Array(6)
            .fill(0)
            .map(function (value, index) {
                return (
                    <div key={index} className="mb-5">
                        <div className="flex flex-row gap-2 w-full">
                            <Skeleton className="size-8 rounded-full dark:bg-neutral-900" />
                            <Skeleton className={clsx(index % 2 === 0 ? 'w-sm' : 'w-full', index % 2 === 0 ? 'h-8' : 'h-16', 'dark:bg-neutral-900')} />
                        </div>
                    </div>
                );
            });
    } else {
        contentView = props.messages.map(function (_message) {
            return <MessageBlock key={_message.id} message={_message} />;
        });
    }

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
            {contentView}
            <div ref={scrollRef} />
            <br />
        </div>
    );
}
