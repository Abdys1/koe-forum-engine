import type { CharacterDescription } from "@/features/character/model/character";
import { UNAUTHORIZED, UNKNOWN_ERROR } from "@/features/character/model/createCharacter";
import { ErrorCode, UpdateCharacterRequest, ValidationErrors } from "@/lib/api/character/types";

export type CharacterDescriptionField = keyof CharacterDescription;

export type UpdateCharacterDescriptionResult =
    | { success: true, description: CharacterDescription }
    | { success: false, errorCodes: string[] };

export const APPEARANCE_MIN_LENGTH = 200;
export const APPEARANCE_MAX_LENGTH = 4000;
export const CHARACTER_DESCRIPTION_MAX_LENGTH = 20000;

const numberFormatter = new Intl.NumberFormat("hu-HU");

const errorMessages: Record<string, string> = {
    CHARACTER_APPEARANCE_INVALID_LENGTH: `A külső leírás ${APPEARANCE_MIN_LENGTH} és ${numberFormatter.format(APPEARANCE_MAX_LENGTH)} karakter közötti hosszúságú lehet.`,
    CHARACTER_BACKSTORY_TOO_LONG: `A háttértörténet legfeljebb ${numberFormatter.format(CHARACTER_DESCRIPTION_MAX_LENGTH)} karakter lehet.`,
    CHARACTER_SECRETS_TOO_LONG: `A titkok és célok legfeljebb ${numberFormatter.format(CHARACTER_DESCRIPTION_MAX_LENGTH)} karakter lehetnek.`,
    CHARACTER_NOTES_TOO_LONG: `A jegyzetek legfeljebb ${numberFormatter.format(CHARACTER_DESCRIPTION_MAX_LENGTH)} karakter lehetnek.`,
    CHARACTER_DESCRIPTION_EMPTY: "A szöveg nem lehet üres.",
    CHARACTER_NOT_EXISTS: "A karakter nem található.",
    CHARACTER_NOT_OWNED: "Csak a saját karaktered leírásait szerkesztheted.",
    CHARACTER_NOT_ACTIVE: "Csak az aktív karaktered leírásait szerkesztheted."
};

const fallbackErrorMessage = "A mentés nem sikerült, próbáld újra később!";

export function toUpdateCharacterDescriptionRequest(field: CharacterDescriptionField, value: string): UpdateCharacterRequest {
    const trimmed = value.trim();
    if (field === "appearance") {
        return { appearance: trimmed };
    }
    return { [field]: trimmed || null };
}

export function toUpdateCharacterErrorCodes(status: number, body: unknown): string[] {
    if (status === 401) {
        return [UNAUTHORIZED];
    }
    const errorBody = body as Partial<ErrorCode & ValidationErrors> | undefined;
    if (errorBody?.errorCode) {
        return [errorBody.errorCode];
    }
    if (errorBody?.errors) {
        return errorBody.errors.map(validationError => validationError.msg);
    }
    return [UNKNOWN_ERROR];
}

export function characterDescriptionErrorMessage(errorCodes: string[]): string {
    const knownErrorCode = errorCodes.find(errorCode => Object.hasOwn(errorMessages, errorCode));
    return knownErrorCode ? errorMessages[knownErrorCode] : fallbackErrorMessage;
}
