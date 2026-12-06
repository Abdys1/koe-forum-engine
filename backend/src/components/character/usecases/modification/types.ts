import { CharacterChanges } from "@src/components/character/models/character";
import { CharacterDetails } from "@src/components/character/usecases/details/types";

export interface CharacterModificationUseCase {
    execute: (input: ModifyCharacterInput) => Promise<ModifyCharacterOutput>
}

export interface ModifyCharacterInput {
    characterId: number,
    userId: number,
    changes: CharacterChanges
}

export interface ModifyCharacterOutput {
    status: CharacterModificationResult,
    character?: CharacterDetails
}

export enum CharacterModificationResult {
    UPDATED,
    NOT_FOUND,
    NOT_OWNED,
    NOT_ACTIVE
}
