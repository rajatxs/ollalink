import { clsx } from 'clsx';
import { Bot, User } from 'lucide-react';
import { useUser } from '@clerk/clerk-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Spinner } from '@/components/ui/spinner';
import { OllamaIcon } from './icons/ollama';
import { GemmaIcon } from './icons/gemma';
import { MistralIcon } from './icons/mistral';
import { DeepSeekIcon } from './icons/deepseek';
import { QwenIcon } from './icons/qwen';

interface IAssistantMessageAvatarProps {
    model: string;
    loading?: boolean;
    className?: string;
    iconClassName?: string;
}

export function AssistantMessageAvatar(props: IAssistantMessageAvatarProps) {
    let icon;

    if (props.model.startsWith('llama')) {
        icon = <OllamaIcon className={clsx(props.iconClassName, 'fill-black dark:fill-white')} />;
    } else if (props.model.startsWith('gemma')) {
        icon = <GemmaIcon className={clsx(props.iconClassName, 'fill-blue-500')} />;
    } else if (props.model.startsWith('mistral')) {
        icon = <MistralIcon className={clsx(props.iconClassName, 'fill-orange-500')} />;
    } else if (props.model.startsWith('deepseek')) {
        icon = <DeepSeekIcon className={clsx(props.iconClassName, 'fill-blue-600 dark:fill-blue-500')} />;
    } else if (props.model.startsWith('qwen')) {
        icon = <QwenIcon className={clsx(props.iconClassName, 'fill-indigo-600 dark:fill-indigo-500')} />;
    } else {
        icon = <Bot className={clsx(props.iconClassName, 'stroke-neutral-500 dark:stroke-neutral-400')} />;
    }

    return (
        <Avatar className={clsx(props.className, 'relative', 'flex', 'justify-center', 'items-center')}>
            <AvatarFallback>{icon}</AvatarFallback>
            <Spinner className={clsx(props.loading ? 'block' : 'hidden', 'absolute', 'size-[125%]', 'stroke-neutral-500', 'dark:stroke-neutral-400')} />
        </Avatar>
    );
}

export function UserMessageAvatar() {
    const { isSignedIn, user } = useUser();
    let imageUrl: string;

    if (isSignedIn && user) {
        imageUrl = user.imageUrl;
    } else {
        imageUrl = '';
    }

    return (
        <Avatar className="shrink-0 w-8 h-8 mt-2 border">
            <AvatarImage src={imageUrl} />
            <AvatarFallback className="bg-black dark:bg-white">
                <User className="h-4 w-4 stroke-white dark:stroke-black" />
            </AvatarFallback>
        </Avatar>
    );
}
