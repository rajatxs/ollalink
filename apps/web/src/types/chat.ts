export interface IChat {
    id: string
    name: string
    isPinned: boolean
    isPublic: boolean
    userId: string
    createdAt: Date
    lastMessageAt: Date
}
