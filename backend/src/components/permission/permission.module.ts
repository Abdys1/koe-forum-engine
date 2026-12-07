import PermissionRepositoryImpl from "@src/components/permission/repositories/permission.repository";
import PermissionCheckUseCaseImpl from "@src/components/permission/usecases/permission_check/permission-check";
import { repositoryProvider } from "@src/components/transaction/transaction.module";
import { asClass } from "awilix";

export const permissionModule = {
    permissionRepositories: repositoryProvider((client) => new PermissionRepositoryImpl(client)),
    permissionCheck: asClass(PermissionCheckUseCaseImpl).singleton(),
};
