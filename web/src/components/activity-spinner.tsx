import { Card, CardContent } from '@/components/ui/card';
import { ReferenceIcon } from '@/components/icons/reference';

interface IActivitySpinnerProps {
    label: string;
}

export function ActivitySpinner(props: IActivitySpinnerProps) {
    return (
        <Card>
            <CardContent className="flex justify-center items-center gap-3">
                <ReferenceIcon className="size-7 animate-spin fill-black dark:fill-white" />
                <div>{props.label}</div>
            </CardContent>
        </Card>
    );
}
