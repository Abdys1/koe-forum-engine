import { describe, expect, it } from "vitest";

import {
    characterDescriptionErrorMessage,
    toUpdateCharacterDescriptionRequest,
    toUpdateCharacterErrorCodes} from "@/features/character/model/characterDescription";
import { UNAUTHORIZED, UNKNOWN_ERROR } from "@/features/character/model/createCharacter";

describe("toUpdateCharacterDescriptionRequest", () => {
    it("sends only the edited description field trimmed", () => {
        expect(toUpdateCharacterDescriptionRequest("backstory", "  Előélet \n")).toEqual({ backstory: "Előélet" });
    });

    it("clears an optional description field when it is left empty", () => {
        expect(toUpdateCharacterDescriptionRequest("notes", "   ")).toEqual({ notes: null });
    });

    it("never clears the appearance", () => {
        expect(toUpdateCharacterDescriptionRequest("appearance", " ")).toEqual({ appearance: "" });
    });
});

describe("toUpdateCharacterErrorCodes", () => {
    it("treats an unauthenticated response as unauthorized", () => {
        expect(toUpdateCharacterErrorCodes(401, undefined)).toEqual([UNAUTHORIZED]);
    });

    it("returns the error code of the response", () => {
        expect(toUpdateCharacterErrorCodes(403, { errorCode: "CHARACTER_MODIFICATION_FORBIDDEN" })).toEqual(["CHARACTER_MODIFICATION_FORBIDDEN"]);
    });

    it("returns the messages of the validation errors", () => {
        const body = { errors: [{ type: "field", msg: "CHARACTER_NOTES_TOO_LONG" }] };

        expect(toUpdateCharacterErrorCodes(400, body)).toEqual(["CHARACTER_NOTES_TOO_LONG"]);
    });

    it("falls back to an unknown error", () => {
        expect(toUpdateCharacterErrorCodes(500, undefined)).toEqual([UNKNOWN_ERROR]);
    });
});

describe("characterDescriptionErrorMessage", () => {
    it("returns the message of the first known error code", () => {
        expect(characterDescriptionErrorMessage([UNKNOWN_ERROR, "CHARACTER_NOTES_TOO_LONG"]))
            .toBe("A jegyzetek legfeljebb 20\u00a0000 karakter lehetnek.");
    });

    it("returns a generic message for unknown error codes", () => {
        expect(characterDescriptionErrorMessage([UNKNOWN_ERROR])).toBe("A mentés nem sikerült, próbáld újra később!");
    });
});
