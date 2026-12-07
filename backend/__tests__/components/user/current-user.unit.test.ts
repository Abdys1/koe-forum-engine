import { AccessLevel, PermissionScope } from '@src/components/permission/models/permission';
import { PermissionRepository } from '@src/components/permission/repositories/types';
import { UserRepository } from '@src/components/user/repositories/types';
import CurrentUserUseCaseImpl from '@src/components/user/usecases/current_user/current-user';
import { CurrentUserResult, CurrentUserUseCase, UserPermission } from '@src/components/user/usecases/current_user/types';
import { fakeRepositoryProvider } from '@test/utils/fake-repository-provider';
import { beforeEach, describe, expect, it, Mocked, vi } from 'vitest';

describe('CurrentUserUseCase', () => {
    let userRepository: Mocked<UserRepository>;
    let permissionRepository: Mocked<PermissionRepository>;
    let currentUser: CurrentUserUseCase;

    beforeEach(() => {
        userRepository = {
            findProfileById: vi.fn().mockResolvedValue({ id: 7, username: 'aragorn', activeCharacterId: 3 }),
            setActiveCharacter: vi.fn(),
        };
        permissionRepository = {
            findAccessByUserIdAndScope: vi.fn(),
            findAllByUserId: vi.fn().mockResolvedValue([{ scope: PermissionScope.CHARACTER, access: AccessLevel.WRITE }]),
        };
        currentUser = new CurrentUserUseCaseImpl(fakeRepositoryProvider(userRepository), fakeRepositoryProvider(permissionRepository));
    });

    describe('execute()', () => {
        it('should return the profile and the permissions of the user', async () => {
            const result = await currentUser.execute({ userId: 7 });

            expect(result).toEqual({
                status: CurrentUserResult.FOUND,
                user: {
                    id: 7,
                    username: 'aragorn',
                    activeCharacterId: 3,
                    permissions: [UserPermission.CAN_VIEW_CHARACTER, UserPermission.CAN_EDIT_CHARACTER]
                }
            });
            expect(userRepository.findProfileById).toHaveBeenCalledWith(7);
            expect(permissionRepository.findAllByUserId).toHaveBeenCalledWith(7);
        });

        it('should return only the view permission for view access', async () => {
            permissionRepository.findAllByUserId.mockResolvedValue([{ scope: PermissionScope.CHARACTER, access: AccessLevel.VIEW }]);

            const result = await currentUser.execute({ userId: 7 });

            expect(result.user?.permissions).toEqual([UserPermission.CAN_VIEW_CHARACTER]);
        });

        it('should return no permissions when the role has none', async () => {
            permissionRepository.findAllByUserId.mockResolvedValue([]);

            const result = await currentUser.execute({ userId: 7 });

            expect(result.user?.permissions).toEqual([]);
        });

        it('should return NOT_FOUND when the user does not exist', async () => {
            userRepository.findProfileById.mockResolvedValue(null);

            const result = await currentUser.execute({ userId: 7 });

            expect(result).toEqual({ status: CurrentUserResult.NOT_FOUND });
            expect(permissionRepository.findAllByUserId).not.toHaveBeenCalled();
        });
    });
});
