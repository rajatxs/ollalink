import { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useModels } from '@/hooks/models';
import { useChatStore } from '@/store/chat';
import { AssistantMessageAvatar } from './message-avatar';

interface IPromptFieldProps {
    disabled?: boolean;
    processing?: boolean;
    onSend(model: string, prompt: string): void;
}

export function PromptField(props: IPromptFieldProps): React.ReactNode {
    const chatStore = useChatStore();
    const { data: models, isLoading: isModelsLoading } = useModels();

    const [model] = useState('');
    const [prompt, setPrompt] = useState('');
    let modelItemView;

    function handleSend() {
        props.onSend(chatStore.selectedModelId, prompt);
        setPrompt('');
    }

    if (Array.isArray(models) && models.length > 0) {
        modelItemView = models.map(function (model) {
            return (
                <SelectItem key={model.id} value={model.id}>
                    <div className="flex flex-row items-center gap-2">
                        <AssistantMessageAvatar model={model.id} size={4} className="size-6" />
                        <span>{model.name}</span>
                    </div>
                </SelectItem>
            );
        });
    }

    useEffect(
        function () {
            if (models && models.length > 0) {
                const [firstModel] = models;
                chatStore.selectModelId(firstModel.id);
            }
        },
        [models],
    );

    return (
        <div className="w-full flex flex-col h-auto border rounded-xl overflow-hidden border-neutral-200 bg-transparent dark:border-neutral-800 focus-within:ring-1 focus-within:ring-neutral-300 dark:focus-within:ring-neutral-700 transition-all">
            <Textarea
                placeholder="Ask anything..."
                className="flex-1 w-full h-auto max-h-[240px] resize-none border-0 shadow-none focus-visible:ring-0 bg-transparent p-4 text-base"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
            />

            <div className="flex justify-between items-center p-2 border-t bg-neutral-50/90 dark:bg-neutral-900/90">
                <div className="flex items-center gap-1">
                    <Select value={chatStore.selectedModelId} onValueChange={chatStore.selectModelId} disabled={isModelsLoading}>
                        <SelectTrigger className="w-40 bg-white">
                            <SelectValue placeholder="Select model" />
                        </SelectTrigger>
                        <SelectContent side="top">{modelItemView}</SelectContent>
                    </Select>
                </div>

                <div>
                    <Button
                        size="icon"
                        className="h-8 w-8 rounded-lg bg-black dark:bg-white"
                        disabled={props.processing || prompt.length === 0 || chatStore.selectedModelId.length === 0}
                        onClick={handleSend}>
                        {props.processing ? <Spinner className="stroke-white dark:stroke-black" /> : <ArrowUp className="h-4 w-4 stroke-white dark:stroke-black" />}
                    </Button>
                </div>
            </div>
        </div>
    );
}
