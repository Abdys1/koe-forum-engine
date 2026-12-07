import Character from "@src/components/character/models/character";
import { CharacterDetails } from "@src/components/character/usecases/details/types";

export function toPublicCharacterDetails(character: Character): CharacterDetails {
    return {
        id: character.id,
        name: character.name,
        sex: character.sex,
        race: character.race,
        imageUrl: character.imageUrl,
        appearance: character.appearance
    };
}

export function toPrivateCharacterDetails(character: Character): CharacterDetails {
    return {
        ...toPublicCharacterDetails(character),
        backstory: character.backstory,
        secrets: character.secrets
    };
}

export function toOwnCharacterDetails(character: Character): CharacterDetails {
    return {
        ...toPrivateCharacterDetails(character),
        notes: character.notes
    };
}
