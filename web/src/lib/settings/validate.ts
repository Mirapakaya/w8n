// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import type { Optional } from '$lib/types/generic';
import defaultSettings from '$lib/settings/defaults';
import {
    expiryOptions,
    savingMethodOptions,
    themeOptions,
    type PartialSettings,
} from '$lib/types/settings';

function validateTypes(input: unknown, reference = defaultSettings as unknown) {
    if (typeof input === 'undefined')
        return true;

    if (typeof input !== typeof reference)
        return false;

    if (typeof reference !== 'object')
        return true;

    if (reference === null || input === null)
        return input === reference;

    if (Array.isArray(reference)) {
        return true;
    }

    if (typeof input !== 'object')
        return false;

    const keys = new Set([
        ...Object.keys(input),
        ...Object.keys(reference)
    ]);

    for (const key of keys) {
        const _input = input as Record<string, unknown>;
        const _reference = reference as Record<string, unknown>;

        if (!validateTypes(_input[key], _reference[key])) {
            return false;
        }
    }

    return true;
}

function validateLiteral(value: Optional<string>, allowed: readonly string[]) {
    return value === undefined || allowed.includes(value);
}

function validateLiterals(literals: [Optional<string>, readonly string[]][]) {
    for (const [value, allowed] of literals) {
        if (!validateLiteral(value, allowed))
            return false;
    }

    return true;
}

export function validateSettings(settings: PartialSettings) {
    if (!settings?.schemaVersion) {
        return false;
    }

    return (
        validateTypes(settings)
        && validateLiterals([
            [settings?.appearance?.theme, themeOptions],
            [settings?.save?.defaultExpiry, expiryOptions],
            [settings?.save?.savingMethod, savingMethodOptions],
        ])
    );
}
