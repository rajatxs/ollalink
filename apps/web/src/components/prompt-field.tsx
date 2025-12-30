import { useState } from 'react';
import { ArrowUpIcon, Pause } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group';
import { useModels } from '@/features/global/hooks';
import { useChatStore } from '@/features/chat/store';
import { AssistantMessageAvatar } from './message-avatar';

interface IPromptFieldProps {
    disabled?: boolean;
    processing?: boolean;
    onSend(model: string, prompt: string): void;
    onStop(): void;
}

export function PromptField(props: IPromptFieldProps): React.ReactNode {
    const chatStore = useChatStore();
    const { data: models, isLoading: isModelsLoading } = useModels();
    const [prompt, setPrompt] = useState('');
    let modelItemView;
    let actionButtonView: React.ReactNode;

    function handleSend() {
        props.onSend(chatStore.selectedModelId, prompt);
        setPrompt('');
    }

    function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && prompt.length > 0) {
            e.preventDefault();
            handleSend();
        }
    }

    if (Array.isArray(models) && models.length > 0) {
        modelItemView = models.map(function (model) {
            return (
                <SelectItem key={model.id} value={model.id}>
                    <div className="flex flex-row items-center gap-2">
                        <AssistantMessageAvatar model={model.id} className="size-6" />
                        <span>{model.name}</span>
                    </div>
                </SelectItem>
            );
        });
    }

    if (props.processing) {
        actionButtonView = (
            <InputGroupButton variant="default" className="ml-auto" size="icon-sm" onClick={props.onStop}>
                <Pause className="stroke-white dark:stroke-black" />
            </InputGroupButton>
        );
    } else {
        actionButtonView = (
            <InputGroupButton variant="default" className="ml-auto" size="icon-sm" disabled={prompt.length === 0 || chatStore.selectedModelId.length === 0} onClick={handleSend}>
                <ArrowUpIcon />
                <span className="sr-only">Send</span>
            </InputGroupButton>
        );
    }

    return (
        <InputGroup>
            <InputGroupTextarea
                placeholder="Ask, Search or Chat..."
                value={prompt}
                className="max-h-56"
                disabled={props.disabled || props.processing}
                onKeyDown={handleKeyDown}
                onChange={(e) => setPrompt(e.target.value)}
            />
            <InputGroupAddon align="block-end" className="border-t rounded-b-[inherit] bg-neutral-50 dark:bg-neutral-900">
                <Select value={chatStore.selectedModelId} onValueChange={chatStore.selectModelId} disabled={props.disabled || isModelsLoading}>
                    <SelectTrigger className="bg-white">
                        <SelectValue placeholder="Select model" />
                    </SelectTrigger>
                    <SelectContent side="top">{modelItemView}</SelectContent>
                </Select>

                {actionButtonView}
            </InputGroupAddon>
        </InputGroup>
    );
}
