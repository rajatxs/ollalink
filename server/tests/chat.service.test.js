import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import db from '../services/pg.service.js';
import chatService from '../services/chat.service.js';

describe('Chat Service', function () {
    const TEST_CHAT_ID = '00000000-0000-0000-0000-000000000100';
    const TEST_USER_ID = 'user_001';
    const TEST_CHAT_NAME = 'Test Chat';

    const TEST_INVALID_CHAT_ID = '00000000-0000-0000-0000-000000000999';

    beforeAll(async function () {
        await db.ref().query('BEGIN');
    });

    afterAll(async function () {
        await db.ref().query('ROLLBACK');
        await db.close();
    });

    it('should create a chat', async function () {
        const chat = await chatService.createWithId(TEST_CHAT_ID, TEST_CHAT_NAME, TEST_USER_ID);

        expect(chat).not.toBeNull();
        expect(chat).toHaveProperty('id');
        expect(chat.id).toBe(TEST_CHAT_ID);
        expect(chat.id).toBeTypeOf('string');
        expect(chat.id).length(36);

        expect(chat).toHaveProperty('name');
        expect(chat.name).toBeTypeOf('string');
        expect(chat.name).toBe(TEST_CHAT_NAME);

        expect(chat).toHaveProperty('isPublic');
        expect(chat.isPublic).toBeTypeOf('boolean');
        expect(chat.isPublic).toBe(false);

        expect(chat).toHaveProperty('isPinned');
        expect(chat.isPinned).toBeTypeOf('boolean');
        expect(chat.isPinned).toBe(false);

        expect(chat).toHaveProperty('userId');
        expect(chat.userId).toBeTypeOf('string');
        expect(chat.userId).toBe(TEST_USER_ID);

        expect(chat).toHaveProperty('createdAt');
        expect(chat.createdAt).toBeInstanceOf(Date);

        expect(chat).toHaveProperty('lastMessageAt');
        expect(chat.lastMessageAt).toBeInstanceOf(Date);
    });

    it('should get a chat by ID', async function () {
        const chat = await chatService.get(TEST_CHAT_ID);

        expect(chat).not.toBeNull();
        expect(chat).toHaveProperty('id');
        expect(chat.id).toBe(TEST_CHAT_ID);
        expect(chat.id).toBeTypeOf('string');
        expect(chat.id).length(36);

        expect(chat).toHaveProperty('name');
        expect(chat.name).toBeTypeOf('string');
        expect(chat.name).toBe(TEST_CHAT_NAME);

        expect(chat).toHaveProperty('isPublic');
        expect(chat.isPublic).toBeTypeOf('boolean');
        expect(chat.isPublic).toBe(false);

        expect(chat).toHaveProperty('isPinned');
        expect(chat.isPinned).toBeTypeOf('boolean');
        expect(chat.isPinned).toBe(false);

        expect(chat).toHaveProperty('userId');
        expect(chat.userId).toBeTypeOf('string');
        expect(chat.userId).toBe(TEST_USER_ID);

        expect(chat).toHaveProperty('createdAt');
        expect(chat.createdAt).toBeInstanceOf(Date);

        expect(chat).toHaveProperty('lastMessageAt');
        expect(chat.lastMessageAt).toBeInstanceOf(Date);
    });

    it('should not find invalid chat by ID', async function () {
        const chat = await chatService.findPublicById(TEST_INVALID_CHAT_ID);
        expect(chat).toBeNull();
    });

    it('should check if chat exists', async function () {
        const exists = await chatService.exists(TEST_CHAT_ID);
        expect(exists).toBe(true);
    });

    it('should not find non-existent chat', async function () {
        const exists = await chatService.exists(TEST_INVALID_CHAT_ID);
        expect(exists).toBe(false);
    });

    it('should check ownership', async function () {
        const isOwner = await chatService.checkOwnership(TEST_CHAT_ID, TEST_USER_ID);
        expect(isOwner).toBe(true);
    });

    it('should not allow ownership for wrong user', async function () {
        const isOwner = await chatService.checkOwnership(TEST_CHAT_ID, 'wrong-user-id');
        expect(isOwner).toBe(false);
    });

    it('should handle invalid chat ID in checkOwnership', async function () {
        const isOwner = await chatService.checkOwnership(TEST_INVALID_CHAT_ID, TEST_USER_ID);
        expect(isOwner).toBe(false);
    });

    it('should update pinned status', async function () {
        const chat = await chatService.updatePinned(TEST_CHAT_ID, true);
        expect(chat).not.toBeNull();
        expect(chat.isPinned).toBe(true);
    });

    it('should update public status', async function () {
        const chat = await chatService.updatePublic(TEST_CHAT_ID, true);
        expect(chat).not.toBeNull();
        expect(chat.isPublic).toBe(true);
    });

    it('should find public chat by ID', async function () {
        const chat = await chatService.findPublicById(TEST_CHAT_ID);
        expect(chat).not.toBeNull();
        expect(chat.isPublic).toBe(true);
    });

    it('should update name', async function () {
        const chat = await chatService.updateName(TEST_CHAT_ID, 'Updated Chat Name');
        expect(chat).not.toBeNull();
        expect(chat.name).toBe('Updated Chat Name');
    });

    it('should get chats for a user', async function () {
        const chats = await chatService.findByUserId(TEST_USER_ID);

        expect(chats).not.toBeNull();
        expect(Array.isArray(chats)).toBe(true);
        expect(chats.length).toBeGreaterThan(0);
        chats.forEach(function (chat) {
            expect(chat.userId).toBe(TEST_USER_ID);
        });
    });

    it('should delete chat', async function () {
        const result = await chatService.delete(TEST_CHAT_ID);
        expect(result).toBe(true);
    });

    it('should not delete non-existent chat', async function () {
        const result = await chatService.delete(TEST_INVALID_CHAT_ID);
        expect(result).toBe(false);
    });

    it('should not exist after deletion', async function () {
        const exists = await chatService.exists(TEST_CHAT_ID);
        expect(exists).toBe(false);
    });

    it('should not find deleted chat by ID', async function () {
        const chat = await chatService.get(TEST_CHAT_ID);
        expect(chat).toBeNull();
    });
});
