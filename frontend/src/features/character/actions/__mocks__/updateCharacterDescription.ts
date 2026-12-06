import { fn } from "storybook/test";

import type { CharacterDescriptionField, UpdateCharacterDescriptionResult } from "@/features/character/model/characterDescription";

export const updateCharacterDescription = fn(
    async (_characterId: string, field: CharacterDescriptionField, value: string): Promise<UpdateCharacterDescriptionResult> =>
        ({ success: true, description: { [field]: value.trim() || undefined } })
);
