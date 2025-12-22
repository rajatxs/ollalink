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

export interface ChatReportPayload {
    reason: string;
    notes: string;
}

export interface ChatReportResponse {
    id: string;
    sid: number;
    section: string;
    reason: string;
    notes: string;
    isResolved: boolean;
    refId: string;
    createdAt: string;
}
