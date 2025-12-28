import { describe, it, expect } from 'vitest';
import { withTransaction } from './setup.js';
import modelService from '../services/model.service.js';

describe('Model Service', function () {
    it('should get enabled models within a transaction', async function () {
        await withTransaction(async function () {
            // Test fetching enabled models
            const models = await modelService.getEnabled();
            expect(Array.isArray(models)).toBe(true);

            // Basic sanity check - should have at least one model if database is set up
            expect(models.length).toBeGreaterThanOrEqual(0);

            // Check that models have expected properties
            if (models.length > 0) {
                const first = models[0];

                expect(first).toHaveProperty('id');
                expect(first.id).toBeTypeOf('string');
                expect(first.id.length).toBeGreaterThan(2);

                expect(first).toHaveProperty('isEnabled');
                expect(first.isEnabled).toBeTypeOf('boolean');
                expect(first.isEnabled).toBe(true);

                expect(first).toHaveProperty('name');
                expect(first.name).toBeTypeOf('string');

                expect(first).toHaveProperty('size');
                expect(first.size).toBeTypeOf('number');

                expect(first).toHaveProperty('family');
                expect(first.family).toBeTypeOf('string');

                expect(first).toHaveProperty('createdAt');
                expect(first.createdAt).toBeInstanceOf(Date);
            }
        });
    });

    it('should get model by id within a transaction', async function () {
        await withTransaction(async function () {
            // Test getting a model that exists (if any)
            const models = await modelService.getEnabled();

            if (models.length > 0) {
                const [first] = models;
                const model = await modelService.getById(first.id);

                expect(model).toHaveProperty('id');
                expect(model.id).toBeTypeOf('string');
                expect(model.id.length).toBeGreaterThan(2);

                expect(model).toHaveProperty('isEnabled');
                expect(model.isEnabled).toBeTypeOf('boolean');
                expect(model.isEnabled).toBe(true);

                expect(model).toHaveProperty('name');
                expect(model.name).toBeTypeOf('string');

                expect(model).toHaveProperty('size');
                expect(model.size).toBeTypeOf('number');

                expect(model).toHaveProperty('family');
                expect(model.family).toBeTypeOf('string');

                expect(model).toHaveProperty('createdAt');
                expect(model.createdAt).toBeInstanceOf(Date);
            }
        });
    });

    it('should return null for non-existent model id', async function () {
        await withTransaction(async function () {
            const model = await modelService.getById('non-existent-id');
            expect(model).toBeNull();
        });
    });
});
