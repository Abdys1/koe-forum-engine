import { Character as CharacterRecord } from "@prisma/client";
import Character, { CharacterChanges, CharacterRace, NewCharacter } from "@src/components/character/models/character";
import { CharacterRepository } from "@src/components/character/repositories/types";
import { DbClient } from "@src/prisma-client";

const INCLUDE_RACE = { race: { select: { id: true, name: true } } } as const;

function toCharacter(record: CharacterRecord & { race: CharacterRace }): Character {
  return {
    id: record.id,
    userId: record.userId,
    name: record.name,
    race: { id: record.race.id, name: record.race.name },
    sex: record.sex,
    imageUrl: record.imageUrl,
    appearance: record.appearance,
    backstory: record.backstory,
    secrets: record.secrets,
    notes: record.notes,
  };
}

export default class CharacterRepositoryImpl implements CharacterRepository {
  private db: DbClient;

  constructor(db: DbClient) {
    this.db = db;
  }

  public async findById(id: number): Promise<Character | null> {
    const character = await this.db.character.findUnique({ where: { id }, include: INCLUDE_RACE });
    return character ? toCharacter(character) : null;
  }

  public async findAllCharacterByUserId(
    userId: number,
  ): Promise<Character[]> {
    const characters = await this.db.character.findMany({
      where: { user: { id: userId } },
      include: INCLUDE_RACE,
    });

    return characters.map(toCharacter);
  }

  public async existsByCharacterName(characterName: string): Promise<boolean> {
    const count = await this.db.character.count({
      where: { name: characterName },
    });
    return count > 0;
  }

  public async create(character: NewCharacter): Promise<Character> {
    const created = await this.db.character.create({
      data: {
        name: character.name,
        sex: character.sex,
        race: { connect: { id: character.raceId } },
        imageUrl: character.imageUrl,
        user: { connect: { id: character.userId } },
        role: { connect: { id: character.roleId } },
      },
      include: INCLUDE_RACE,
    });
    return toCharacter(created);
  }

  public async update(id: number, changes: CharacterChanges): Promise<Character> {
    const updated = await this.db.character.update({
      where: { id },
      data: changes,
      include: INCLUDE_RACE,
    });
    return toCharacter(updated);
  }
}
