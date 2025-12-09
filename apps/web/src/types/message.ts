export interface IMessage {
    id: string
    type: string
    role: 'user' | 'assistant'
    status: 'pending' | 'processing' | 'done' | 'error'
    modelId: string
    chatId: string
    userId: string
    content: string
    tokenCount: number

    // TODO: Remove isDone property
    isDone: boolean
    createdAt: Date
}
