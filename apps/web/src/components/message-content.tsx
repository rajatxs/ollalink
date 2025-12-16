import { useState, useEffect, Fragment } from 'react';
import { clsx } from 'clsx';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check, AlertCircle } from 'lucide-react';
import { useCopyToClipboard } from '@uidotdev/usehooks';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneLight, oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useSystemScheme } from '@/hooks/theme';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableHeader, TableHead, TableRow, TableCell, TableCaption, TableFooter } from '@/components/ui/table';
import { getCodeLanguageName } from '@/lib/message';
import type { MessageStatus } from '@/types/message';
import type { ExtraProps } from 'react-markdown';

interface IMessageContentProps {
    status: MessageStatus;
    content: string;
}

type IMessageCodeBlockProps = React.ClassAttributes<HTMLElement> & React.HTMLAttributes<HTMLElement> & ExtraProps;

export function MessageContent(props: IMessageContentProps) {
    if (props.status === 'error') {
        return (
            <Alert variant="destructive" className="mt-4">
                <AlertCircle />
                <AlertDescription>{props.content}</AlertDescription>
            </Alert>
        );
    } else {
        return (
            <div className="prose prose-neutral dark:prose-invert max-w-none">
                <Markdown
                    remarkPlugins={[remarkGfm]}
                    // @ts-ignore
                    Override
                    default
                    HTML
                    elements
                    with
                    custom
                    React
                    components={{
                        a({ node, ...props }) {
                            // TODO: Show link open confirmation dialog
                            return <a {...props} target="_blank" rel="noopener noreferrer" className="text-primary font-medium underline underline-offset-4" />;
                        },
                        // For code blocks (triple backticks)
                        code(codeBlockProps) {
                            return <MessageCodeBlock {...codeBlockProps} />;
                        },
                        table({ node, ...props }) {
                            return (
                                <div className="my-4 w-full overflow-auto mt-3 rounded-[18px] border">
                                    <Table {...props} />
                                </div>
                            );
                        },
                        thead({ node, ...props }) {
                            return <TableHeader {...props} />;
                        },
                        tbody({ node, ...props }) {
                            return <TableBody {...props} />;
                        },
                        tr({ node, ...props }) {
                            return <TableRow {...props} />;
                        },
                        th({ node, ...props }) {
                            return <TableHead className="font-semibold" {...props} />;
                        },
                        td({ node, ...props }) {
                            return <TableCell {...props} />;
                        },
                        caption({ node, ...props }) {
                            return <TableCaption {...props} />;
                        },
                        tfoot({ node, ...props }) {
                            return <TableFooter {...props} />;
                        },
                    }}>
                    {props.content}
                </Markdown>
            </div>
        );
    }
}

function MessageCodeBlock(props: IMessageCodeBlockProps) {
    const [, copyToClipboard] = useCopyToClipboard();
    const systemTheme = useSystemScheme();
    const [isCopied, setIsCopied] = useState<boolean>(false);
    const match = /language-(\w+)/.exec(props.className || '');
    const rawContent = String(props.children);

    let codeLanguage: string, label: string;
    let copyButtonContentView: React.ReactNode;

    if (Array.isArray(match) && match.length > 0) {
        const [, _lang] = match;
        codeLanguage = _lang;
    } else {
        codeLanguage = 'text';
    }

    label = getCodeLanguageName(codeLanguage);

    function handleCopy() {
        copyToClipboard(rawContent);
        setIsCopied(true);
    }

    if (isCopied) {
        copyButtonContentView = (
            <Fragment>
                <Check />
                <span>Copied</span>
            </Fragment>
        );
    } else {
        copyButtonContentView = (
            <Fragment>
                <Copy />
                <span>Copy</span>
            </Fragment>
        );
    }

    useEffect(
        function () {
            if (isCopied) {
                setTimeout(function () {
                    setIsCopied(false);
                }, 10000);
            }
        },
        [isCopied],
    );

    if (match) {
        return (
            <div data-code-lang={codeLanguage} className="mt-3 rounded-tl-[18px] rounded-tr-[18px]">
                <div className="flex flex-row h-12 px-4 justify-between items-center rounded-t-[inherit] font-sans bg-neutral-100 dark:bg-neutral-800">
                    <span className="font-semibold">{label}</span>
                    <div>
                        <Button variant="outline" size="sm" disabled={isCopied} onClick={handleCopy}>
                            {copyButtonContentView}
                        </Button>
                    </div>
                </div>
                <SyntaxHighlighter
                    // @ts-ignore
                    style={systemTheme === 'dark' ? oneDark : oneLight}
                    language={codeLanguage}
                    PreTag="div" // Render the code block in a div
                    customStyle={{
                        borderBottomLeftRadius: '18px',
                        borderBottomRightRadius: '18px',
                        marginTop: 0,
                        borderRadius: 0,
                    }}
                    {...props}>
                    {rawContent.replace(/\n$/, '')}
                </SyntaxHighlighter>
            </div>
        );
    } else {
        return (
            // For inline code (`code`)
            <code className={clsx(props.className, 'px-2 py-1 rounded-md font-mono text-sm bg-neutral-100 whitespace-break-spaces dark:bg-neutral-800')} {...props}>
                {props.children}
            </code>
        );
    }
}
