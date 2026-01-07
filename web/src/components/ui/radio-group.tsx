import * as React from 'react';
import { CircleIcon } from 'lucide-react';
import { RadioGroup as RadioGroupPrimitive, RadioGroupItem as RadioGroupItemPrimitive, Indicator } from '@radix-ui/react-radio-group';
import { cn } from '@/lib/utils';

export function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive>) {
    return <RadioGroupPrimitive data-slot="radio-group" className={cn('grid gap-3 w-full', className)} {...props} />;
}

export function RadioGroupItem({ className, ...props }: React.ComponentProps<typeof RadioGroupItemPrimitive>) {
    return (
        <RadioGroupItemPrimitive
            data-slot="radio-group-item"
            className={cn(
                'border-input text-primary dark:bg-input/30 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 flex size-4 rounded-full shadow-xs focus-visible:ring-[3px] aria-invalid:ring-[3px] group/radio-group-item peer relative aspect-square shrink-0 border outline-none after:absolute after:-inset-x-3 after:-inset-y-2 disabled:cursor-not-allowed disabled:opacity-50',
                className,
            )}
            {...props}>
            <Indicator data-slot="radio-group-indicator" className="group-aria-invalid/radio-group-item:text-destructive text-primary flex size-4 items-center justify-center">
                <CircleIcon className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 fill-current" />
            </Indicator>
        </RadioGroupItemPrimitive>
    );
}
