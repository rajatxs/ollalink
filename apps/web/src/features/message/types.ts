import type { UIMessage } from '@ai-sdk/react';

export interface MessageMetadata {
    modelId: string;
    tokenCount: number;
    createdAt: Date;
}

export type Message = UIMessage<MessageMetadata>;
