import { CharacterRepository } from "@src/components/character/repositories/types";
import { toOwnCharacterDetails, toPrivateCharacterDetails, toPublicCharacterDetails } from "@src/components/character/usecases/details/mapper";
import {
    CharacterDetailsInput,
    CharacterDetailsOutput,
    CharacterDetailsResult,
    CharacterDetailsUseCase
} from "@src/components/character/usecases/details/types";
import { PermissionCheckResult } from "@src/components/permission/usecases/permission_check/types";
import { RepositoryProvider } from "@src/components/transaction/types";
import { UserRepository } from "@src/components/user/repositories/types";

export default class CharacterDetailsUseCaseImpl implements CharacterDetailsUseCase {
    constructor(
        private readonly characterRepositories: RepositoryProvider<CharacterRepository>,
        private readonly userRepositories: RepositoryProvider<UserRepository>
    ) {}

    public execute = async (input: CharacterDetailsInput): Promise<CharacterDetailsOutput> => {
        const character = await this.characterRepositories.get().findById(input.characterId);
        if (!character) {
            return { status: CharacterDetailsResult.NOT_FOUND };
        }

        const viewer = await this.userRepositories.get().findProfileById(input.viewerId);
        if (viewer?.activeCharacterId === character.id) {
            return { status: CharacterDetailsResult.FOUND, character: toOwnCharacterDetails(character) };
        }

        const details = input.access >= PermissionCheckResult.CAN_VIEW ? toPrivateCharacterDetails(character) : toPublicCharacterDetails(character);
        return { status: CharacterDetailsResult.FOUND, character: details };
    };
}
