export type MessageStatus = 'pending' | 'processing' | 'done' | 'error';

export type MessageStreamEvent = 'messages' | 'chunk' | 'complete' | 'error' | 'test';

export type MessageStreamChunk = {
    isDone: boolean;
    content: string;
    messageId: string;
};

export interface IMessage {
    id: string;
    type: string;
    role: 'user' | 'assistant';
    status: MessageStatus;
    modelId: string;
    chatId: string;
    userId: string;
    content: string;
    tokenCount: number;
    isDone: boolean;
    createdAt: Date;
}
