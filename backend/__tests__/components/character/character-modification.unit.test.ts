import Character from '@src/components/character/models/character';
import { CharacterRepository } from '@src/components/character/repositories/types';
import CharacterModificationUseCaseImpl from '@src/components/character/usecases/modification/character-modification';
import { CharacterModificationResult, CharacterModificationUseCase } from '@src/components/character/usecases/modification/types';
import { PermissionCheckResult } from '@src/components/permission/usecases/permission_check/types';
import { UserRepository } from '@src/components/user/repositories/types';
import { fakeRepositoryProvider } from '@test/utils/fake-repository-provider';
import { beforeEach, describe, expect, it, Mocked, vi } from 'vitest';

describe('CharacterModificationUseCase', () => {
    const OWNER_ID = 7;
    const CHARACTER_ID = 3;
    const GAME_MASTER_ID = 9;
    const character: Character = {
        id: CHARACTER_ID,
        userId: OWNER_ID,
        name: 'Aragorn',
        race: { id: 1, name: 'Ember' },
        sex: 1,
        imageUrl: '/a.jpg',
        appearance: 'Magas, sötét hajú kósza.',
        backstory: 'Északon nőtt fel.',
        secrets: null,
        notes: null
    };
    let characterRepository: Mocked<CharacterRepository>;
    let userRepository: Mocked<UserRepository>;
    let characterModification: CharacterModificationUseCase;

    beforeEach(() => {
        characterRepository = {
            create: vi.fn(),
            findById: vi.fn().mockResolvedValue(character),
            findAllCharacterByUserId: vi.fn(),
            existsByCharacterName: vi.fn(),
            update: vi.fn().mockImplementation(async (_id, changes) => ({ ...character, ...changes })),
        };
        userRepository = {
            findProfileById: vi.fn().mockImplementation(async (userId) => ({ id: userId, username: `user${userId}`, activeCharacterId: userId === OWNER_ID ? CHARACTER_ID : null })),
            setActiveCharacter: vi.fn()
        };
        characterModification = new CharacterModificationUseCaseImpl(fakeRepositoryProvider(characterRepository), fakeRepositoryProvider(userRepository));
    });

    describe('execute()', () => {
        it('should store the changes and return the updated character', async () => {
            const result = await characterModification.execute({
                characterId: CHARACTER_ID,
                userId: OWNER_ID,
                access: PermissionCheckResult.FORBIDDEN,
                changes: { secrets: 'Ő a trón örököse.', notes: null }
            });

            expect(characterRepository.update).toHaveBeenCalledWith(CHARACTER_ID, { secrets: 'Ő a trón örököse.', notes: null });
            expect(result.status).toBe(CharacterModificationResult.UPDATED);
            expect(result.character).toEqual(expect.objectContaining({
                appearance: 'Magas, sötét hajú kósza.',
                backstory: 'Északon nőtt fel.',
                secrets: 'Ő a trón örököse.',
                notes: null
            }));
        });

        it('should return NOT_FOUND when the character does not exist', async () => {
            characterRepository.findById.mockResolvedValue(null);

            const result = await characterModification.execute({ characterId: CHARACTER_ID, userId: OWNER_ID, access: PermissionCheckResult.FORBIDDEN, changes: { notes: 'Jegyzet' } });

            expect(result).toEqual({ status: CharacterModificationResult.NOT_FOUND });
            expect(characterRepository.update).not.toHaveBeenCalled();
        });

        it('should return FORBIDDEN when the character belongs to another user', async () => {
            const result = await characterModification.execute({ characterId: CHARACTER_ID, userId: OWNER_ID + 1, access: PermissionCheckResult.FORBIDDEN, changes: { notes: 'Jegyzet' } });

            expect(result).toEqual({ status: CharacterModificationResult.FORBIDDEN });
            expect(characterRepository.update).not.toHaveBeenCalled();
        });


        it('should let a user with write access update a character that is not active', async () => {

            const result = await characterModification.execute({ characterId: CHARACTER_ID, userId: GAME_MASTER_ID, access: PermissionCheckResult.CAN_WRITE, changes: { secrets: 'Mesélői titok' } });

            expect(characterRepository.update).toHaveBeenCalledWith(CHARACTER_ID, { secrets: 'Mesélői titok' });
            expect(result.status).toBe(CharacterModificationResult.UPDATED);
            expect(result.character).toEqual(expect.objectContaining({ backstory: 'Északon nőtt fel.', secrets: 'Mesélői titok' }));
            expect(result.character).not.toHaveProperty('notes');
        });

        it('should return FORBIDDEN when a user with only view access changes another character', async () => {
            const result = await characterModification.execute({ characterId: CHARACTER_ID, userId: GAME_MASTER_ID, access: PermissionCheckResult.CAN_VIEW, changes: { secrets: 'Titok' } });

            expect(result).toEqual({ status: CharacterModificationResult.FORBIDDEN });
            expect(characterRepository.update).not.toHaveBeenCalled();
        });

        it('should return FORBIDDEN when a user with write access changes the notes of another character', async () => {

            const result = await characterModification.execute({ characterId: CHARACTER_ID, userId: GAME_MASTER_ID, access: PermissionCheckResult.CAN_WRITE, changes: { secrets: 'Titok', notes: 'Mesélői jegyzet' } });

            expect(result).toEqual({ status: CharacterModificationResult.FORBIDDEN });
            expect(characterRepository.update).not.toHaveBeenCalled();
        });


        it('should return FORBIDDEN when another character of the owner is active', async () => {
            userRepository.findProfileById.mockResolvedValue({ id: OWNER_ID, username: 'owner', activeCharacterId: CHARACTER_ID + 1 });

            const result = await characterModification.execute({ characterId: CHARACTER_ID, userId: OWNER_ID, access: PermissionCheckResult.FORBIDDEN, changes: { notes: 'Jegyzet' } });

            expect(userRepository.findProfileById).toHaveBeenCalledWith(OWNER_ID);
            expect(result).toEqual({ status: CharacterModificationResult.FORBIDDEN });
            expect(characterRepository.update).not.toHaveBeenCalled();
        });

        it('should return FORBIDDEN when the owner has no active character', async () => {
            userRepository.findProfileById.mockResolvedValue({ id: OWNER_ID, username: 'owner', activeCharacterId: null });

            const result = await characterModification.execute({ characterId: CHARACTER_ID, userId: OWNER_ID, access: PermissionCheckResult.FORBIDDEN, changes: { notes: 'Jegyzet' } });

            expect(result).toEqual({ status: CharacterModificationResult.FORBIDDEN });
            expect(characterRepository.update).not.toHaveBeenCalled();
        });

        it('should let a user with write access update a not active own character', async () => {
            userRepository.findProfileById.mockResolvedValue({ id: OWNER_ID, username: 'owner', activeCharacterId: null });

            const result = await characterModification.execute({ characterId: CHARACTER_ID, userId: OWNER_ID, access: PermissionCheckResult.CAN_WRITE, changes: { secrets: 'Titok' } });

            expect(result.status).toBe(CharacterModificationResult.UPDATED);
            expect(result.character).toEqual(expect.objectContaining({ secrets: 'Titok' }));
            expect(result.character).not.toHaveProperty('notes');
        });

        it('should propagate the error when the update fails', async () => {
            characterRepository.update.mockRejectedValue(new Error('db hiba'));

            await expect(characterModification.execute({ characterId: CHARACTER_ID, userId: OWNER_ID, access: PermissionCheckResult.FORBIDDEN, changes: { notes: 'Jegyzet' } }))
                .rejects.toThrowError('db hiba');
        });
    });
});
