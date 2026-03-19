import clsx from 'clsx';
import { Sparkles, Telescope, Code, BookOpenText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePromptInputController } from '@/components/ai-elements/prompt-input';
import { promptTemplates } from '@/data/prompts';

interface IPromptCategory {
    id: string;
    label: string;
    icon: React.ReactNode;
}

interface IPromptSuggestionsCategoryProps {
    className?: string;
    onSuggestion?(prompt: string): void;
}

const categories: IPromptCategory[] = [
    {
        id: 'create',
        label: 'Create',
        icon: <Sparkles />,
    },
    {
        id: 'explore',
        label: 'Explore',
        icon: <Telescope />,
    },
    {
        id: 'code',
        label: 'Code',
        icon: <Code />,
    },
    {
        id: 'learn',
        label: 'Learn',
        icon: <BookOpenText />,
    },
];

export function PromptSuggestionsCategory(props: IPromptSuggestionsCategoryProps) {
    const inputController = usePromptInputController();

    function getRandomPrompt(category: string): string {
        const prompts = promptTemplates[category];
        if (!prompts || prompts.length === 0) {
            return '';
        }
        const randomIndex = Math.floor(Math.random() * prompts.length);
        return prompts[randomIndex];
    }

    function handleSuggestion(prompt: string) {
        inputController.textInput.setInput(prompt);
        if (typeof props.onSuggestion === 'function') {
            props.onSuggestion(prompt);
        }
    }

    const itemsView = categories.map(function (category) {
        return (
            <Button key={category.id} variant="outline" onClick={() => handleSuggestion(getRandomPrompt(category.id))}>
                {category.icon}
                <span>{category.label}</span>
            </Button>
        );
    });
    return <div className={clsx(props.className, 'grid grid-cols-2 w-full sm:flex sm:flex-row sm:w-auto gap-3')}>{itemsView}</div>;
}
