import { describe, expect, it } from 'vitest';
import {
    MAX_TOOL_DESCRIPTION_LENGTH,
    validateExternalToolDefinition,
} from '../src/server/exports';

describe('validateExternalToolDefinition', () => {
    it('accepts a complete definition', () => {
        const definition = {
            name: 'get_status',
            description: 'Return status.',
            inputSchema: { verbose: { type: 'boolean' as const, optional: true } },
            timeoutMs: 5000,
        };
        expect(validateExternalToolDefinition(definition)).toBe(definition);
    });

    it.each(['', 'has spaces', 'has.dot', '../escape', 'a'.repeat(65)])(
        'rejects invalid local tool name %s',
        (name) => {
            expect(() => validateExternalToolDefinition({ name })).toThrow(/definition\.name/);
        },
    );

    it.each([99, 300001, 100.5, Number.NaN])('rejects invalid timeout %s', (timeoutMs) => {
        expect(() => validateExternalToolDefinition({ name: 'valid', timeoutMs })).toThrow(
            /timeoutMs/,
        );
    });

    it.each([1001, 1083, 20000, MAX_TOOL_DESCRIPTION_LENGTH])(
        'accepts a %s-character description',
        (length) => {
            const definition = { name: 'valid', description: 'x'.repeat(length) };
            expect(validateExternalToolDefinition(definition)).toBe(definition);
        },
    );

    it('rejects a description over the safety ceiling', () => {
        expect(() =>
            validateExternalToolDefinition({
                name: 'valid',
                description: 'x'.repeat(MAX_TOOL_DESCRIPTION_LENGTH + 1),
            }),
        ).toThrow(/description/);
    });

    it('rejects malformed optional fields', () => {
        expect(() =>
            validateExternalToolDefinition({ name: 'valid', description: 42 }),
        ).toThrow(/description/);
        expect(() =>
            validateExternalToolDefinition({ name: 'valid', inputSchema: [] }),
        ).toThrow(/inputSchema/);
    });
});
