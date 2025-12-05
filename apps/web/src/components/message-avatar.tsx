import { clsx } from 'clsx';
import { Bot, User } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Spinner } from '@/components/ui/spinner';
import { OllamaIcon } from './icons/ollama';
import { GemmaIcon } from './icons/gemma';

interface IAssistantMessageAvatarProps {
    model: string;
    size?: number;
    loading?: boolean;
    className?: string;
}

export function AssistantMessageAvatar(props: IAssistantMessageAvatarProps) {
    const iconClasses = clsx(`size-${props.size || 4}`);
    let icon;

    if (props.model.startsWith('llama')) {
        icon = (
            <AvatarFallback className="bg-blue-500 dark:bg-blue-700">
                <OllamaIcon className={clsx(iconClasses, 'fill-white')} />
            </AvatarFallback>
        );
    } else if (props.model.startsWith('gemma')) {
        icon = (
            <AvatarFallback className="bg-sky-500 dark:bg-sky-700">
                <GemmaIcon className={clsx(iconClasses, 'fill-white')} />
            </AvatarFallback>
        );
    } else {
        icon = (
            <AvatarFallback className="bg-neutral-100 dark:bg-neutral-700">
                <Bot className={clsx(iconClasses, 'stroke-black dark:stroke-white')} />
            </AvatarFallback>
        );
    }

    return (
        <Avatar className={clsx(props.className, 'relative', 'flex', 'justify-center', 'items-center')}>
            {icon} <Spinner className={clsx(props.loading ? 'block' : 'hidden', 'absolute', 'size-10', 'stroke-black')} />
        </Avatar>
    );
}

export function UserMessageAvatar() {
    return (
        <Avatar className="shrink-0 w-8 h-8 mt-2 border">
            <AvatarFallback className="bg-black dark:bg-white">
                <User className="h-4 w-4 stroke-white dark:stroke-black" />
            </AvatarFallback>
        </Avatar>
    );
}
