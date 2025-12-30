import type { UIMessage } from '@ai-sdk/react';

export interface MessageMetadata {
    modelId: string;
    tokenCount: number;
    createdAt: Date | string;
}

export type IMessageRole = 'system' | 'user' | 'assistant';
export type Message = UIMessage<MessageMetadata>;
export type IMessage = Message;
