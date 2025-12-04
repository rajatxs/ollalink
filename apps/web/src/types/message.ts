export interface IMessage {
    id: string
    type: string
    role: 'user' | 'assistant'
    modelId: string
    chatId: string
    userId: string
    content: string
    tokenCount: number
    isDone: boolean
    createdAt: Date

}
