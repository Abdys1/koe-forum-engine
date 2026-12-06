import Character from "@src/components/character/models/character";
import { CharacterDetails } from "@src/components/character/usecases/details/types";

export function toCharacterDetails(character: Character, viewerId: number): CharacterDetails {
    const details: CharacterDetails = {
        id: character.id,
        name: character.name,
        sex: character.sex,
        race: character.race,
        imageUrl: character.imageUrl,
        appearance: character.appearance,
        isOwn: character.userId === viewerId
    };
    if (!details.isOwn) {
        return details;
    }

    return {
        ...details,
        backstory: character.backstory,
        secrets: character.secrets,
        notes: character.notes
    };
}
