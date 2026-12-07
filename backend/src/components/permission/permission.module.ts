import PermissionRepositoryImpl from "@src/components/permission/repositories/permission.repository";
import RoleRepositoryImpl from "@src/components/permission/repositories/role.repository";
import PermissionCheckUseCaseImpl from "@src/components/permission/usecases/permission_check/permission-check";
import { repositoryProvider } from "@src/components/transaction/transaction.module";
import { asClass } from "awilix";

export const permissionModule = {
    permissionRepositories: repositoryProvider((client) => new PermissionRepositoryImpl(client)),
    roleRepositories: repositoryProvider((client) => new RoleRepositoryImpl(client)),
    permissionCheck: asClass(PermissionCheckUseCaseImpl).singleton(),
};
