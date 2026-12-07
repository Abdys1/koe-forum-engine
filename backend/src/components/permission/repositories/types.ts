import { AccessLevel, Permission, PermissionScope } from "@src/components/permission/models/permission";
import Role from "@src/components/permission/models/role";

export interface PermissionRepository {
    findAccessByUserIdAndScope: (userId: number, scope: PermissionScope) => Promise<AccessLevel | null>;
    findAllByUserId: (userId: number) => Promise<Permission[]>;
}

export interface RoleRepository {
    findDefault: () => Promise<Role | null>;
}
