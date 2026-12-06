import { describe, expect, it } from "vitest";

import { canEditCharacterSheet, Character, toCharacter } from "@/features/character/model/character";
import { Sex } from "@/lib/api/character/types";

describe("toCharacter", () => {
    it("maps the API character details to the view model", () => {
        const details = {
            id: 7, name: "Arwen", sex: Sex.FEMALE, race: { id: 2, name: "Elf" }, imageUrl: "/arwen.png",
            isOwn: true, appearance: "Magas", backstory: "Előélet", secrets: null
        };

        expect(toCharacter(details)).toEqual({
            id: "7",
            name: "Arwen",
            imageUrl: "/arwen.png",
            raceName: "Elf",
            sex: "no",
            isOwn: true,
            appearance: "Magas",
            backstory: "Előélet",
            secrets: undefined,
            notes: undefined
        });
    });
});

describe("canEditCharacterSheet", () => {
    const character: Character = { id: "7", name: "Arwen", imageUrl: "/arwen.png", raceName: "Elf", sex: "no", isOwn: true };

    it("allows editing the own active character", () => {
        expect(canEditCharacterSheet(character, 7)).toBe(true);
    });

    it("denies editing an own character that is not active", () => {
        expect(canEditCharacterSheet(character, 8)).toBe(false);
    });

    it("denies editing when the user has no active character", () => {
        expect(canEditCharacterSheet(character, null)).toBe(false);
    });

    it("denies editing the character of another user", () => {
        expect(canEditCharacterSheet({ ...character, isOwn: false }, 7)).toBe(false);
    });
});
