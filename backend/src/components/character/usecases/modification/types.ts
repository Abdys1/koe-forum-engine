import { CharacterChanges } from "@src/components/character/models/character";
import { CharacterDetails } from "@src/components/character/usecases/details/types";
import { PermissionCheckResult } from "@src/components/permission/usecases/permission_check/types";

export interface CharacterModificationUseCase {
    execute: (input: ModifyCharacterInput) => Promise<ModifyCharacterOutput>
}

export interface ModifyCharacterInput {
    characterId: number,
    userId: number,
    access: PermissionCheckResult,
    changes: CharacterChanges
}

export interface ModifyCharacterOutput {
    status: CharacterModificationResult,
    character?: CharacterDetails
}

export enum CharacterModificationResult {
    UPDATED,
    NOT_FOUND,
    FORBIDDEN
}
