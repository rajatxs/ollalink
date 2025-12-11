export type MessageStatus = 'pending' | 'processing' | 'done' | 'error';

export interface IMessage {
    id: string
    type: string
    role: 'user' | 'assistant'
    status: MessageStatus
    modelId: string
    chatId: string
    userId: string
    content: string
    tokenCount: number
    isDone: boolean
    createdAt: Date
}
