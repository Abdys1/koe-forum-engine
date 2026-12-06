import { CharacterRepository } from "@src/components/character/repositories/types";
import { toCharacterDetails } from "@src/components/character/usecases/details/mapper";
import {
    CharacterModificationResult,
    CharacterModificationUseCase,
    ModifyCharacterInput,
    ModifyCharacterOutput
} from "@src/components/character/usecases/modification/types";
import { RepositoryProvider } from "@src/components/transaction/types";

export default class CharacterModificationUseCaseImpl implements CharacterModificationUseCase {
    constructor(private readonly characterRepositories: RepositoryProvider<CharacterRepository>) {}

    public execute = async (input: ModifyCharacterInput): Promise<ModifyCharacterOutput> => {
        const character = await this.characterRepositories.get().findById(input.characterId);
        if (!character) {
            return { status: CharacterModificationResult.NOT_FOUND };
        }
        if (character.userId !== input.userId) {
            return { status: CharacterModificationResult.NOT_OWNED };
        }

        const updated = await this.characterRepositories.get().update(input.characterId, input.changes);
        return { status: CharacterModificationResult.UPDATED, character: toCharacterDetails(updated, input.userId) };
    };
}
