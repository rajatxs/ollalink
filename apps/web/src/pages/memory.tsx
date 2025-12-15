import { Fragment } from 'react';
import { Plus, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { LayoutContainer } from '@/components/layout-container';

export default function MemoryPage() {
    const memories = [
        'Lorem ipsum dolor sit amet consectetur adipisicing elit.',
        'Lorem ipsum dolor sit amet consectetur adipisicing elit. Voluptates iusto corporis, quo repudiandae cupiditate esse sint. Veritatis quod perspiciatis delectus.',
        'Lorem ipsum dolor sit amet consectetur adipisicing elit. Voluptates iusto corporis, quo repudiandae cupiditate esse sint. Veritatis quod perspiciatis delectus.',
    ];

    const toolbarView = (
        <Fragment>
            <Button>
                <Plus />
                <span>Add</span>
            </Button>
            <Button variant="outline">
                <Info />
                <span className="hidden sm:inline">Show examples</span>
            </Button>
        </Fragment>
    );

    return (
        <LayoutContainer title="Memory" toolbar={toolbarView}>
            <main className="grow overflow-y-auto px-2">
                <div className="w-full max-w-md md:max-w-lg lg:max-w-xl mx-auto mt-5 md:mt-8">
                    <header>
                        <h1 className="text-2xl font-medium">Memory</h1>
                        <p className="mt-2 text-muted-foreground">Share your life details and preferences for better responses.</p>
                    </header>

                    <div className="flex flex-col gap-3 mt-5">
                        {memories.map(function (memory, index) {
                            return (
                                <Card key={index} className="p-2 shadow-none">
                                    <CardContent className="p-2">
                                        <p>{memory}</p>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </div>
            </main>
        </LayoutContainer>
    );
}
