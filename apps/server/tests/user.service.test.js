import { describe, it, expect } from 'vitest';
import { withTransaction } from './setup.js';
import userService from '../services/user.service.js';

describe('User Service', function () {
    let testUserId = 'user_001';
    let testCreatedUserId = 'test_user_002';

    it('should get user by ID', async function () {
        // Test fetching an existing user
        await withTransaction(async function () {
            const user = await userService.get(testUserId);

            expect(user).not.toBeNull();
            expect(user).toBeInstanceOf(Object);

            expect(user.id).toBe(testUserId);

            expect(user.isEnabled).toBeDefined();
            expect(user.isEnabled).toBeTypeOf('boolean');
            expect(user.isEnabled).toBe(true);

            expect(user.imageUrl).toBeDefined();
            expect(user.imageUrl).toBeTypeOf('string');
            expect(user.imageUrl).toBe('');

            expect(user.email).toBeDefined();
            expect(user.email).toBeTypeOf('string');
            expect(user.email).toBe('john.doe@example.com');

            expect(user.firstName).toBeDefined();
            expect(user.firstName).toBeTypeOf('string');
            expect(user.firstName).toBe('John');

            expect(user.lastName).toBeDefined();
            expect(user.lastName).toBeTypeOf('string');
            expect(user.lastName).toBe('Doe');

            expect(user.createdAt).toBeDefined();
            expect(user.createdAt).toBeInstanceOf(Date);

            expect(user.updatedAt).toBeDefined();
            expect(user.updatedAt).toBeInstanceOf(Date);
        });
    });

    it('should check if user exists', async function () {
        // Test checking existence of existing and non-existing users
        await withTransaction(async function () {
            const exists = await userService.exists(testUserId);
            expect(exists).toBe(true);

            const notExists = await userService.exists('non-existent-user');
            expect(notExists).toBe(false);
        });
    });

    it('should return null for non-existent user', async function () {
        // Test fetching a non-existent user
        await withTransaction(async function () {
            const user = await userService.get('non-existent-user');
            expect(user).toBeNull();
        });
    });

    it('should create and update user', async function () {
        // Test creating a new user and then updating it
        await withTransaction(async function () {
            const newUser = {
                id: testCreatedUserId,
                firstName: 'Jane',
                lastName: 'Smith',
                imageUrl: '',
                email: 'jane.smith@example.com',
            };

            const updatedUser = {
                id: testUserId,
                firstName: 'John',
                lastName: 'Doe Updated',
                imageUrl: 'updated-image.jpg',
                email: 'john.doe.updated@example.com',
            };

            // Verify the created user has the correct data
            const created = await userService.create(newUser);
            expect(created).not.toBeNull();
            expect(created.id).toBe(newUser.id);
            expect(created.firstName).toBe(newUser.firstName);
            expect(created.lastName).toBe(newUser.lastName);
            expect(created.email).toBe(newUser.email);
            expect(created.createdAt).toBeInstanceOf(Date);
            expect(created.updatedAt).toBeInstanceOf(Date);

            // Verify the update works correctly
            const updated = await userService.update(updatedUser);
            expect(updated).not.toBeNull();
            expect(updated.id).toBe(updatedUser.id);
            expect(updated.firstName).toBe(updatedUser.firstName);
            expect(updated.lastName).toBe(updatedUser.lastName);
            expect(updated.imageUrl).toBe(updatedUser.imageUrl);
            expect(updated.email).toBe(updatedUser.email);
            expect(updated.updatedAt).toBeInstanceOf(Date);
        });
    });
});
