import type { IMessage } from './message';

export interface IChat {
    id: string;
    name: string;
    isPinned: boolean;
    isPublic: boolean;
    userId: string;
    createdAt: Date;
    lastMessageAt: Date;
}

export interface SharedChat extends Omit<IChat, 'isPinned' | 'isPublic'> {
    messages: IMessage[];
}
