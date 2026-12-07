import { CharacterRace } from "@src/components/character/models/character";
import { Sex } from "@src/components/character/types";
import { PermissionCheckResult } from "@src/components/permission/usecases/permission_check/types";

export interface CharacterDetailsUseCase {
    execute: (input: CharacterDetailsInput) => Promise<CharacterDetailsOutput>
}

export interface CharacterDetailsInput {
    characterId: number,
    viewerId: number,
    access: PermissionCheckResult
}

export interface CharacterDetails {
    id: number,
    name: string,
    sex: Sex,
    race: CharacterRace,
    imageUrl: string,
    appearance: string | null,
    backstory?: string | null,
    secrets?: string | null,
    notes?: string | null
}

export interface CharacterDetailsOutput {
    status: CharacterDetailsResult,
    character?: CharacterDetails
}

export enum CharacterDetailsResult {
    FOUND,
    NOT_FOUND
}
