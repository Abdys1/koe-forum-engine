import { CharacterRepository } from '@src/components/character/repositories/types';
import { Sex } from '@src/components/character/types';
import CharacterRegistrationUseCaseImpl from '@src/components/character/usecases/registration/character-registration';
import { CharacterRegistrationUseCase, CreateCharacterInput } from '@src/components/character/usecases/registration/types';
import { EquipmentRepository } from '@src/components/equipment/repositories/types';
import { RoleRepository } from '@src/components/permission/repositories/types';
import { StorageService, UploadedFile } from '@src/components/storage';
import { fakeRepositoryProvider } from '@test/utils/fake-repository-provider';
import { fakeTransactionManager } from '@test/utils/fake-transaction-manager';
import { beforeEach, describe, expect, it, Mocked, vi } from 'vitest';

describe('CharacterRegistrationUseCase', () => {
    const CREATED_ID = 11;
    const DEFAULT_ROLE_ID = 5;
    const IMAGE: UploadedFile = { originalname: 'aragorn.png', mimetype: 'image/png', size: 3, buffer: Buffer.from([1, 2, 3]) };
    let characterRepository: Mocked<CharacterRepository>;
    let equipmentRepository: Mocked<EquipmentRepository>;
    let storageService: Mocked<StorageService>;
    let roleRepository: Mocked<RoleRepository>;
    let characterRegistration: CharacterRegistrationUseCase;

    beforeEach(() => {
        characterRepository = {
            create: vi.fn().mockImplementation(async ({ raceId, ...character }) => ({ ...character, id: CREATED_ID, race: { id: raceId, name: 'Ember' } })),
            findById: vi.fn(),
            findAllCharacterByUserId: vi.fn(),
            existsByCharacterName: vi.fn(),
            update: vi.fn(),
        };
        equipmentRepository = {
            findAll: vi.fn(),
            findAllByIds: vi.fn(),
            findAllByCharacterId: vi.fn(),
            replaceAllByCharacterId: vi.fn().mockResolvedValue(undefined),
            findById: vi.fn(),
            findByNameAndTypeId: vi.fn(),
            countAssignmentsById: vi.fn(),
            findSlotUsageByIds: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
        };
        storageService = {
            upload: vi.fn().mockResolvedValue({
                filename: 'abc.png',
                path: 'characters/abc.png',
                url: '/.data/uploads/characters/abc.png',
                mimetype: 'image/png',
                size: 3
            }),
            delete: vi.fn().mockResolvedValue(undefined),
        };
        roleRepository = {
            findDefault: vi.fn().mockResolvedValue({ id: DEFAULT_ROLE_ID, name: 'Játékos' })
        };
        characterRegistration = new CharacterRegistrationUseCaseImpl(
            fakeTransactionManager(),
            fakeRepositoryProvider(characterRepository),
            fakeRepositoryProvider(equipmentRepository),
            storageService,
            fakeRepositoryProvider(roleRepository)
        );
    });

    describe('execute()', () => {
        it('should store the image in the character image directory', async () => {
            await characterRegistration.execute(inputWithEquipmentIds([]));

            expect(storageService.upload).toHaveBeenCalledWith(IMAGE, 'characters');
        });

        it('should create the character of the owner with the default role', async () => {
            await characterRegistration.execute(inputWithEquipmentIds([]));

            expect(characterRepository.create).toHaveBeenCalledWith({
                userId: 1,
                name: 'Aragorn a Kósza',
                raceId: 1,
                sex: Sex.MALE,
                imageUrl: '/.data/uploads/characters/abc.png',
                roleId: DEFAULT_ROLE_ID
            });
        });

        it('should throw and not store the image when no default role is configured', async () => {
            roleRepository.findDefault.mockResolvedValue(null);

            await expect(characterRegistration.execute(inputWithEquipmentIds([]))).rejects.toThrowError('No default role is configured for new characters');
            expect(storageService.upload).not.toHaveBeenCalled();
            expect(characterRepository.create).not.toHaveBeenCalled();
        });

        it('should return the created character', async () => {
            const result = await characterRegistration.execute(inputWithEquipmentIds([]));

            expect(result).toEqual({
                id: CREATED_ID,
                name: 'Aragorn a Kósza',
                sex: Sex.MALE,
                race: { id: 1, name: 'Ember' },
                imageUrl: '/.data/uploads/characters/abc.png'
            });
        });

        it('should assign the equipment to the created character', async () => {
            await characterRegistration.execute(inputWithEquipmentIds([4, 4, 7]));

            expect(equipmentRepository.replaceAllByCharacterId).toHaveBeenCalledWith(CREATED_ID, [4, 4, 7]);
        });

        it('should propagate the error when the equipment assignment fails', async () => {
            equipmentRepository.replaceAllByCharacterId.mockRejectedValue(new Error('db hiba'));

            await expect(characterRegistration.execute(inputWithEquipmentIds([1]))).rejects.toThrowError('db hiba');
        });

        it('should delete the stored image when the character creation fails', async () => {
            characterRepository.create.mockRejectedValue(new Error('db hiba'));

            await expect(characterRegistration.execute(inputWithEquipmentIds([]))).rejects.toThrowError('db hiba');
            expect(storageService.delete).toHaveBeenCalledWith('characters/abc.png');
        });

        it('should propagate the original error when the image deletion also fails', async () => {
            equipmentRepository.replaceAllByCharacterId.mockRejectedValue(new Error('db hiba'));
            storageService.delete.mockRejectedValue(new Error('storage hiba'));

            await expect(characterRegistration.execute(inputWithEquipmentIds([1]))).rejects.toThrowError('db hiba');
        });

        it('should not create the character when the image upload fails', async () => {
            storageService.upload.mockRejectedValue(new Error('storage hiba'));

            await expect(characterRegistration.execute(inputWithEquipmentIds([]))).rejects.toThrowError('storage hiba');
            expect(characterRepository.create).not.toHaveBeenCalled();
        });

        it('should keep the stored image when the character creation succeeds', async () => {
            await characterRegistration.execute(inputWithEquipmentIds([]));

            expect(storageService.delete).not.toHaveBeenCalled();
        });
    });

    function inputWithEquipmentIds(equipmentIds: number[]): CreateCharacterInput {
        return {
            owner: { id: 1, username: 'test_user' },
            name: 'Aragorn a Kósza',
            sex: Sex.MALE,
            raceId: 1,
            equipmentIds,
            image: IMAGE
        };
    }
});
