import { PermissionRepository } from "@src/components/permission/repositories/types";
import { toPermissionCheckResult } from "@src/components/permission/usecases/permission_check/mapper";
import {
    CheckPermissionInput,
    CheckPermissionOutput,
    PermissionCheckUseCase
} from "@src/components/permission/usecases/permission_check/types";
import { RepositoryProvider } from "@src/components/transaction/types";

export default class PermissionCheckUseCaseImpl implements PermissionCheckUseCase {
    constructor(private readonly permissionRepositories: RepositoryProvider<PermissionRepository>) {}

    public execute = async (input: CheckPermissionInput): Promise<CheckPermissionOutput> => {
        const access = await this.permissionRepositories.get().findAccessByUserIdAndScope(input.userId, input.scope);
        return { status: toPermissionCheckResult(access) };
    };
}
