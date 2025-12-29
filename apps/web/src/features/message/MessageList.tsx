import { clsx } from 'clsx';
import { Skeleton } from '@/components/ui/skeleton';

interface IMessageListProps {
    loading: boolean;
    children: React.ReactNode;
}

export function MessageList(props: IMessageListProps): React.ReactNode {
    let contentView: React.ReactNode;

    if (props.loading) {
        contentView = Array(6)
            .fill(0)
            .map(function (_, index) {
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
        contentView = props.children;
    }

    return <div className="flex w-full max-w-2xl mx-auto gap-0 flex-col min-h-full">{contentView}</div>;
}
