import type { SelectableSex } from "@/features/character/model/sex";
import { toSelectableSex } from "@/features/character/model/sex";
import type { UserPermission } from "@/lib/api/auth/types";
import { CharacterSheetDetails } from "@/lib/api/character/types";
import { PostCharacter } from "@/lib/api/posts/types";

export interface CharacterQuote {
    text: string,
    locationId: number,
    postNumber: number
}

export interface CharacterDescription {
    appearance?: string,
    backstory?: string,
    secrets?: string,
    notes?: string
}

export interface Character extends PostCharacter, CharacterDescription {
    raceName: string,
    sex: SelectableSex,
    includesPrivateDescription: boolean,
    includesNotes: boolean,
    quote?: CharacterQuote
}

export function toCharacterDescription(details: CharacterSheetDetails): CharacterDescription {
    return {
        appearance: details.appearance ?? undefined,
        backstory: details.backstory ?? undefined,
        secrets: details.secrets ?? undefined,
        notes: details.notes ?? undefined
    };
}

export function toCharacter(details: CharacterSheetDetails): Character {
    return {
        id: String(details.id),
        name: details.name,
        imageUrl: details.imageUrl,
        raceName: details.race.name,
        sex: toSelectableSex(details.sex),
        includesPrivateDescription: details.backstory !== undefined,
        includesNotes: details.notes !== undefined,
        ...toCharacterDescription(details)
    };
}

export function canEditCharacterSheet(character: Character, activeCharacterId: number | null, permissions: UserPermission[]): boolean {
    return character.id === String(activeCharacterId) || permissions.includes("CAN_EDIT_CHARACTER");
}
