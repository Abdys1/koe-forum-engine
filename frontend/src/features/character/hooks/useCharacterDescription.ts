import { useState } from "react";

import { updateCharacterDescription } from "@/features/character/actions/updateCharacterDescription";
import { Character, CharacterDescription } from "@/features/character/model/character";
import { characterDescriptionErrorMessage, CharacterDescriptionField } from "@/features/character/model/characterDescription";

export interface CharacterDescriptionEditor {
    description: CharacterDescription,
    saveDescription: (field: CharacterDescriptionField, value: string) => Promise<string | null>
}

export function useCharacterDescription(character: Character): CharacterDescriptionEditor {
    const [description, setDescription] = useState<CharacterDescription>({
        appearance: character.appearance,
        backstory: character.backstory,
        secrets: character.secrets,
        notes: character.notes
    });

    const saveDescription = async (field: CharacterDescriptionField, value: string) => {
        const result = await updateCharacterDescription(character.id, field, value);
        if (!result.success) {
            return characterDescriptionErrorMessage(result.errorCodes);
        }
        setDescription(result.description);
        return null;
    };

    return { description, saveDescription };
}
