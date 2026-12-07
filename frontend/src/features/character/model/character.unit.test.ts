import { describe, expect, it } from "vitest";

import { canEditCharacterSheet, Character, toCharacter } from "@/features/character/model/character";
import { Sex } from "@/lib/api/character/types";

describe("toCharacter", () => {
    it("maps the API character details with the private description to the view model", () => {
        const details = {
            id: 7, name: "Arwen", sex: Sex.FEMALE, race: { id: 2, name: "Elf" }, imageUrl: "/arwen.png",
            appearance: "Magas", backstory: "Előélet", secrets: null, notes: null
        };

        expect(toCharacter(details)).toEqual({
            id: "7",
            name: "Arwen",
            imageUrl: "/arwen.png",
            raceName: "Elf",
            sex: "no",
            includesPrivateDescription: true,
            includesNotes: true,
            appearance: "Magas",
            backstory: "Előélet",
            secrets: undefined,
            notes: undefined
        });
    });

    it("marks the private description as included even when its fields are empty", () => {
        const details = {
            id: 7, name: "Arwen", sex: Sex.FEMALE, race: { id: 2, name: "Elf" }, imageUrl: "/arwen.png",
            appearance: null, backstory: null, secrets: null, notes: null
        };

        expect(toCharacter(details)).toEqual(expect.objectContaining({ includesPrivateDescription: true, includesNotes: true }));
    });

    it("marks the notes as not included when the API omits only them", () => {
        const details = {
            id: 7, name: "Arwen", sex: Sex.FEMALE, race: { id: 2, name: "Elf" }, imageUrl: "/arwen.png",
            appearance: "Magas", backstory: null, secrets: null
        };

        expect(toCharacter(details)).toEqual(expect.objectContaining({ includesPrivateDescription: true, includesNotes: false }));
    });

    it("marks the private description as not included when the API omits it", () => {
        const details = { id: 7, name: "Arwen", sex: Sex.FEMALE, race: { id: 2, name: "Elf" }, imageUrl: "/arwen.png", appearance: "Magas" };

        expect(toCharacter(details)).toEqual(expect.objectContaining({ includesPrivateDescription: false, includesNotes: false }));
    });
});

describe("canEditCharacterSheet", () => {
    const character: Character = { id: "7", name: "Arwen", imageUrl: "/arwen.png", raceName: "Elf", sex: "no", includesPrivateDescription: true, includesNotes: true };

    it("allows editing the active character", () => {
        expect(canEditCharacterSheet(character, 7, [])).toBe(true);
    });

    it("denies editing a character that is not active", () => {
        expect(canEditCharacterSheet(character, 8, [])).toBe(false);
    });

    it("denies editing when the user has no active character", () => {
        expect(canEditCharacterSheet(character, null, [])).toBe(false);
    });

    it("allows editing another character with the edit permission", () => {
        expect(canEditCharacterSheet(character, 8, ["CAN_EDIT_CHARACTER"])).toBe(true);
    });

    it("denies editing another character with only the view permission", () => {
        expect(canEditCharacterSheet(character, 8, ["CAN_VIEW_CHARACTER"])).toBe(false);
    });
});
