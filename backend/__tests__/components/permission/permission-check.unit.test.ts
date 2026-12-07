import { PermissionScope } from '@src/components/permission/models/permission';
import { PermissionRepository } from '@src/components/permission/repositories/types';
import PermissionCheckUseCaseImpl from '@src/components/permission/usecases/permission_check/permission-check';
import { PermissionCheckResult, PermissionCheckUseCase } from '@src/components/permission/usecases/permission_check/types';
import { fakeRepositoryProvider } from '@test/utils/fake-repository-provider';
import { beforeEach, describe, expect, it, Mocked, vi } from 'vitest';

describe('PermissionCheckUseCase', () => {
    const USER_ID = 7;
    let permissionRepository: Mocked<PermissionRepository>;
    let permissionCheck: PermissionCheckUseCase;

    beforeEach(() => {
        permissionRepository = {
            findAccessByUserIdAndScope: vi.fn().mockResolvedValue(null),
            findAllByUserId: vi.fn()
        };
        permissionCheck = new PermissionCheckUseCaseImpl(fakeRepositoryProvider(permissionRepository));
    });

    describe('execute()', () => {
        it('should return CAN_WRITE when the role of the user has write access to the scope', async () => {
            permissionRepository.findAccessByUserIdAndScope.mockResolvedValue('WRITE');

            const result = await permissionCheck.execute({ userId: USER_ID, scope: PermissionScope.CHARACTER });

            expect(permissionRepository.findAccessByUserIdAndScope).toHaveBeenCalledWith(USER_ID, PermissionScope.CHARACTER);
            expect(result).toEqual({ status: PermissionCheckResult.CAN_WRITE });
        });

        it('should return CAN_VIEW when the role of the user has view access to the scope', async () => {
            permissionRepository.findAccessByUserIdAndScope.mockResolvedValue('VIEW');

            const result = await permissionCheck.execute({ userId: USER_ID, scope: PermissionScope.CHARACTER });

            expect(result).toEqual({ status: PermissionCheckResult.CAN_VIEW });
        });

        it('should return FORBIDDEN when the role of the user has no access to the scope', async () => {
            const result = await permissionCheck.execute({ userId: USER_ID, scope: PermissionScope.CHARACTER });

            expect(result).toEqual({ status: PermissionCheckResult.FORBIDDEN });
        });
    });
});
