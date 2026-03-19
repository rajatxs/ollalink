import { useState, useEffect, useMemo } from 'react';
import { Lightbulb, Earth, CheckIcon, BoxIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useModels } from '@/features/global/hooks';
import { AssistantMessageAvatar } from '@/components/message-avatar';
import { Item, ItemContent, ItemMedia, ItemTitle } from '@/components/ui/item';
import { usePromptInputController } from '@/components/ai-elements/prompt-input';
import {
    ModelSelector,
    ModelSelectorContent,
    ModelSelectorEmpty,
    ModelSelectorInput,
    ModelSelectorItem,
    ModelSelectorList,
    ModelSelectorLogoGroup,
    ModelSelectorName,
    ModelSelectorTrigger,
} from '@/components/ai-elements/model-selector';

export interface IChatModelSelectorProps {
    onSelect?: (modelId: string) => void;
}

export function ChatModelSelector(props: IChatModelSelectorProps) {
    const controller = usePromptInputController();
    const { data, isLoading } = useModels();
    const [open, setOpen] = useState(false);

    let triggerContentView: React.ReactNode;
    let listView: React.ReactNode;

    // Get the selected model
    const selectedModel = useMemo(
        function () {
            if (Array.isArray(data) && data.length > 0 && controller.modelId.value.length > 0) {
                return data.find((model) => model.id === controller.modelId.value) || null;
            } else {
                return null;
            }
        },
        [data, controller.modelId.value],
    );

    /**
     * Handles model selection.
     * @param modelId The ID of the model to select.
     */
    function handleModelSelect(modelId: string): void {
        controller.modelId.setValue(modelId);
        setOpen(false);

        // Call the onSelect callback if it is defined
        if (typeof props.onSelect === 'function') {
            props.onSelect(modelId);
        }
    }

    if (isLoading) {
        // Loading view
        triggerContentView = (
            <Button variant="outline" disabled>
                <Spinner />
                <span className="hidden sm:inline">Loading</span>
            </Button>
        );
    } else if (selectedModel) {
        // Selected model view
        triggerContentView = (
            <Button variant="outline">
                <AssistantMessageAvatar model={selectedModel.id} className="size-6" />
                <div className="hidden sm:inline">{selectedModel.name}</div>
            </Button>
        );
    } else {
        // No model selected view
        triggerContentView = (
            <Button variant="outline">
                <BoxIcon />
                <span className="hidden sm:inline">Select model</span>
            </Button>
        );
    }

    if (isLoading) {
        // Loading view
        listView = (
            <Item variant="muted">
                <ItemMedia>
                    <Spinner />
                </ItemMedia>
                <ItemContent>
                    <ItemTitle className="line-clamp-1">Loading models...</ItemTitle>
                </ItemContent>
            </Item>
        );
    } else if (Array.isArray(data)) {
        // Models list view
        const itemsView = data.map(function (model) {
            const featureItemView = model.features.map(function (featureName, featureIndex) {
                return <ModelFeatureBadge key={featureIndex} name={featureName} />;
            });

            return (
                <ModelSelectorItem key={model.id} value={model.id} onSelect={handleModelSelect}>
                    <AssistantMessageAvatar model={model.id} className="size-6 bg-transparent" />
                    <div className="flex-1">
                        <ModelSelectorName>{model.name}</ModelSelectorName>
                        <div className="text-muted-foreground">
                            <small>{model.size}B parameters</small>
                        </div>
                    </div>
                    <ModelSelectorLogoGroup>{featureItemView}</ModelSelectorLogoGroup>
                    {controller.modelId.value === model.id ? <CheckIcon className="ml-auto size-4" /> : <div className="ml-auto size-4" />}
                </ModelSelectorItem>
            );
        });

        listView = (
            <ModelSelectorList>
                <ModelSelectorEmpty>No models found.</ModelSelectorEmpty>
                {itemsView}
            </ModelSelectorList>
        );
    }

    // Set the first model as the default model
    useEffect(
        function () {
            if (Array.isArray(data) && data.length > 0 && controller.modelId.value.length === 0) {
                const [first] = data;
                controller.modelId.setValue(first.id);
            }
        },
        [data],
    );

    return (
        <ModelSelector onOpenChange={setOpen} open={open}>
            {/* Model selector trigger */}
            <ModelSelectorTrigger asChild>{triggerContentView}</ModelSelectorTrigger>

            {/* Model selector content */}
            <ModelSelectorContent>
                <ModelSelectorInput placeholder="Search models..." />
                {listView}
            </ModelSelectorContent>
        </ModelSelector>
    );
}

/** Model feature badge. */
function ModelFeatureBadge({ name }: { name: string }) {
    let Icon: any;

    if (name === 'web_search') {
        Icon = Earth;
    } else if (name === 'thinking') {
        Icon = Lightbulb;
    }

    return (
        <div className="flex justify-center items-center size-5 rounded-full border bg-white border-black dark:bg-black dark:border-neutral-300">
            <Icon className="size-3 stroke-black dark:stroke-neutral-300" />
        </div>
    );
}
