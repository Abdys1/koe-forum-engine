import { CharacterRepository } from "@src/components/character/repositories/types";
import { fromInput, toOutput } from "@src/components/character/usecases/registration/mapper";
import {
  CharacterRegistrationUseCase,
  CreateCharacterInput,
  CreateCharacterOutput,
} from "@src/components/character/usecases/registration/types";
import { EquipmentRepository } from "@src/components/equipment/repositories/types";
import logger from "@src/components/logger/logger";
import { RoleRepository } from "@src/components/permission/repositories/types";
import { StorageService } from "@src/components/storage";
import { RepositoryProvider, TransactionManager } from "@src/components/transaction/types";

export const CHARACTER_IMAGE_DIRECTORY = "characters";

export default class CharacterRegistrationUseCaseImpl implements CharacterRegistrationUseCase {
  constructor(
    private readonly transactionManager: TransactionManager,
    private readonly characterRepositories: RepositoryProvider<CharacterRepository>,
    private readonly equipmentRepositories: RepositoryProvider<EquipmentRepository>,
    private readonly storageService: StorageService,
    private readonly roleRepositories: RepositoryProvider<RoleRepository>,
  ) {}

  public execute = async (createCharacterDto: CreateCharacterInput): Promise<CreateCharacterOutput> => {
    const defaultRole = await this.roleRepositories.get().findDefault();
    if (!defaultRole) {
      throw new Error("No default role is configured for new characters");
    }

    const image = await this.storageService.upload(createCharacterDto.image, CHARACTER_IMAGE_DIRECTORY);
    try {
      const character = await this.transactionManager.execute(async (tx) => {
        const character = await this.characterRepositories.inTransaction(tx).create(fromInput(createCharacterDto, image.url, defaultRole.id));
        await this.equipmentRepositories.inTransaction(tx).replaceAllByCharacterId(character.id, createCharacterDto.equipmentIds);
        return character;
      });
      return toOutput(character);
    } catch (error) {
      await this.storageService.delete(image.path).catch((deleteError) => logger.error(deleteError));
      throw error;
    }
  };
}
