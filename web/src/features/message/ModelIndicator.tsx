import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useModel } from '@/features/global/hooks';
import { AssistantMessageAvatar } from '@/components/message-avatar';

export interface IModelIndicatorProps {
    loading: boolean;
    modelId: string;
}

export function ModelIndicator(props: IModelIndicatorProps) {
    const { data, isLoading } = useModel(props.modelId);
    let labelContentView: React.ReactNode;
    let tooltipContentView: React.ReactNode;

    if (isLoading) {
        labelContentView = <Skeleton className="w-24 h-6 dark:bg-neutral-900" />;
        tooltipContentView = <TooltipContent side="right">...</TooltipContent>;
    } else if (data) {
        labelContentView = <span className="text-sm font-medium">{data.name}</span>;
        tooltipContentView = (
            <TooltipContent side="right">
                <p>
                    {data.name} ({data.size}B parameters)
                </p>
            </TooltipContent>
        );
    } else {
        labelContentView = <span className="text-sm font-medium">Assistant</span>;
        tooltipContentView = (
            <TooltipContent side="right">
                <p>Unspecified model</p>
            </TooltipContent>
        );
    }

    return (
        <Tooltip>
            <TooltipTrigger className="flex flex-row w-fit items-center gap-2">
                <AssistantMessageAvatar model={props.modelId} loading={props.loading} className="shrink-0 size-8 bg-muted" iconClassName="size-5" />
                {labelContentView}
            </TooltipTrigger>
            {tooltipContentView}
        </Tooltip>
    );
}
