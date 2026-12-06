import Character, { CharacterChanges, NewCharacter } from "@src/components/character/models/character";
import { Creatable, Updatable } from "@src/types";

export interface CharacterRepository extends Creatable<Character, NewCharacter>, Updatable<Character, CharacterChanges> {
    findById: (id: number) => Promise<Character | null>;
    findAllCharacterByUserId: (userId: number) => Promise<Character[]>;
    existsByCharacterName: (characterName: string) => Promise<boolean>;
}
