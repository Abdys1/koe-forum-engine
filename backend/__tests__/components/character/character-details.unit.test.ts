import Character from '@src/components/character/models/character';
import { CharacterRepository } from '@src/components/character/repositories/types';
import CharacterDetailsUseCaseImpl from '@src/components/character/usecases/details/character-details';
import { CharacterDetailsResult, CharacterDetailsUseCase } from '@src/components/character/usecases/details/types';
import { fakeRepositoryProvider } from '@test/utils/fake-repository-provider';
import { beforeEach, describe, expect, it, Mocked, vi } from 'vitest';

describe('CharacterDetailsUseCase', () => {
    const OWNER_ID = 7;
    const character: Character = {
        id: 3,
        userId: OWNER_ID,
        name: 'Aragorn',
        race: { id: 2, name: 'Elf' },
        sex: 1,
        imageUrl: '/a.jpg',
        appearance: 'Magas, sötét hajú kósza.',
        backstory: 'Északon nőtt fel.',
        secrets: 'Ő a trón örököse.',
        notes: 'Kardot kell javíttatni.'
    };
    let characterRepository: Mocked<CharacterRepository>;
    let characterDetails: CharacterDetailsUseCase;

    beforeEach(() => {
        characterRepository = {
            create: vi.fn(),
            findById: vi.fn().mockResolvedValue(character),
            findAllCharacterByUserId: vi.fn(),
            existsByCharacterName: vi.fn(),
            update: vi.fn(),
        };
        characterDetails = new CharacterDetailsUseCaseImpl(fakeRepositoryProvider(characterRepository));
    });

    describe('execute()', () => {
        it('should return every description field of the character to its owner', async () => {
            const result = await characterDetails.execute({ characterId: 3, viewerId: OWNER_ID });

            expect(result).toEqual({
                status: CharacterDetailsResult.FOUND,
                character: {
                    id: 3,
                    name: 'Aragorn',
                    sex: 1,
                    race: { id: 2, name: 'Elf' },
                    imageUrl: '/a.jpg',
                    appearance: 'Magas, sötét hajú kósza.',
                    isOwn: true,
                    backstory: 'Északon nőtt fel.',
                    secrets: 'Ő a trón örököse.',
                    notes: 'Kardot kell javíttatni.'
                }
            });
            expect(characterRepository.findById).toHaveBeenCalledWith(3);
        });

        it('should return only the public description fields to another user', async () => {
            const result = await characterDetails.execute({ characterId: 3, viewerId: OWNER_ID + 1 });

            expect(result).toStrictEqual({
                status: CharacterDetailsResult.FOUND,
                character: {
                    id: 3,
                    name: 'Aragorn',
                    sex: 1,
                    race: { id: 2, name: 'Elf' },
                    imageUrl: '/a.jpg',
                    appearance: 'Magas, sötét hajú kósza.',
                    isOwn: false
                }
            });
        });

        it('should return the missing description fields as null', async () => {
            characterRepository.findById.mockResolvedValue({ ...character, appearance: null, backstory: null, secrets: null, notes: null });

            const result = await characterDetails.execute({ characterId: 3, viewerId: OWNER_ID });

            expect(result.character).toEqual(expect.objectContaining({ appearance: null, backstory: null, secrets: null, notes: null }));
        });

        it('should return NOT_FOUND when the character does not exist', async () => {
            characterRepository.findById.mockResolvedValue(null);

            const result = await characterDetails.execute({ characterId: 3, viewerId: OWNER_ID });

            expect(result).toEqual({ status: CharacterDetailsResult.NOT_FOUND });
        });
    });
});
