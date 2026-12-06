// https://en.wikipedia.org/wiki/ISO/IEC_5218
export enum Sex {
  MALE = 1,
  FEMALE = 2,
}

export interface CharacterRegistrationRequestDto {
  name: string;
  sex: Sex;
  raceId: number;
  equipmentIds?: number[];
}

export const CharacterDescriptionLimits = {
  APPEARANCE_MIN_LENGTH: 200,
  APPEARANCE_MAX_LENGTH: 4000,
  DESCRIPTION_MAX_LENGTH: 20000,
} as const;

export const UPDATABLE_CHARACTER_FIELDS = ['appearance', 'backstory', 'secrets', 'notes'] as const;

export interface CharacterUpdateRequestDto {
  appearance?: string;
  backstory?: string | null;
  secrets?: string | null;
  notes?: string | null;
}
