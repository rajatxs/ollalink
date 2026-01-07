export type MemoryRole = 'user' | 'assistant' | 'system';

export interface Memory {
    id: string
    role: MemoryRole
    content: string
    createdAt: string
}

export interface MemoryCreateParams {
    content: string;
    role: MemoryRole;
}

export interface MemoryDeleteResponse {
    id: string;
    success: boolean;
    message: string;
}
