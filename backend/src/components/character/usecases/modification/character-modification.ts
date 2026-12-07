import Character from "@src/components/character/models/character";
import { CharacterRepository } from "@src/components/character/repositories/types";
import { toOwnCharacterDetails, toPrivateCharacterDetails } from "@src/components/character/usecases/details/mapper";
import { CharacterDetails } from "@src/components/character/usecases/details/types";
import {
    CharacterModificationResult,
    CharacterModificationUseCase,
    ModifyCharacterInput,
    ModifyCharacterOutput
} from "@src/components/character/usecases/modification/types";
import { PermissionCheckResult } from "@src/components/permission/usecases/permission_check/types";
import { RepositoryProvider } from "@src/components/transaction/types";
import { UserRepository } from "@src/components/user/repositories/types";

export default class CharacterModificationUseCaseImpl implements CharacterModificationUseCase {
    constructor(
        private readonly characterRepositories: RepositoryProvider<CharacterRepository>,
        private readonly userRepositories: RepositoryProvider<UserRepository>
    ) {}

    public execute = async (input: ModifyCharacterInput): Promise<ModifyCharacterOutput> => {
        const character = await this.characterRepositories.get().findById(input.characterId);
        if (!character) {
            return { status: CharacterModificationResult.NOT_FOUND };
        }

        const user = await this.userRepositories.get().findProfileById(input.userId);
        if (user?.activeCharacterId === character.id) {
            return this.update(input, toOwnCharacterDetails);
        }

        if (input.access === PermissionCheckResult.CAN_WRITE && input.changes.notes === undefined) {
            return this.update(input, toPrivateCharacterDetails);
        }

        return { status: CharacterModificationResult.FORBIDDEN };
    };

    private async update(input: ModifyCharacterInput, toDetails: (character: Character) => CharacterDetails): Promise<ModifyCharacterOutput> {
        const updated = await this.characterRepositories.get().update(input.characterId, input.changes);
        return { status: CharacterModificationResult.UPDATED, character: toDetails(updated) };
    }
}
