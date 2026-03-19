import type { FileUIPart } from 'ai';
import type { IMessage } from '../message/types';

export interface IChat {
    id: string;
    name: string;
    isPinned: boolean;
    isPublic: boolean;
    userId: string;
    lastMessageAt: string;
    createdAt: string | Date;
}

export interface IChatSubmitData {
    modelId: string;
    text: string;
    isThinking: boolean;
    enableWebSearch: boolean;
    attachments: FileUIPart[];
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
