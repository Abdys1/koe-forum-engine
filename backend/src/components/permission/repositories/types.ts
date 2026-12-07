import { AccessLevel, PermissionScope } from "@src/components/permission/models/permission";
import Role from "@src/components/permission/models/role";

export interface PermissionRepository {
    findAccessByUserIdAndScope: (userId: number, scope: PermissionScope) => Promise<AccessLevel | null>;
}

export interface RoleRepository {
    findDefault: () => Promise<Role | null>;
}
