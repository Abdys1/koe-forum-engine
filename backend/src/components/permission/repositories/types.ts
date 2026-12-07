import { AccessLevel, PermissionScope } from "@src/components/permission/models/permission";

export interface PermissionRepository {
    findAccessByUserIdAndScope: (userId: number, scope: PermissionScope) => Promise<AccessLevel | null>;
}
