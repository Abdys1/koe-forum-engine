export interface CharacterRace {
  id: number;
  name: string;
}

export interface CharacterDescription {
  appearance: string | null;
  backstory: string | null;
  secrets: string | null;
  notes: string | null;
}

export type CharacterChanges = Partial<CharacterDescription>;

export default interface Character extends CharacterDescription {
  id: number;
  userId: number;
  name: string;
  race: CharacterRace;
  sex: number;
  imageUrl: string;
}

export interface NewCharacter {
  userId: number;
  name: string;
  raceId: number;
  sex: number;
  imageUrl: string;
  roleId: number;
}
