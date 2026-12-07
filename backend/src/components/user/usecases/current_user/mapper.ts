import { AccessLevel, Permission, PermissionScope } from "@src/components/permission/models/permission";
import { UserPermission } from "@src/components/user/usecases/current_user/types";

const userPermissions: Record<PermissionScope, Record<AccessLevel, UserPermission[]>> = {
    CHARACTER: {
        VIEW: [UserPermission.CAN_VIEW_CHARACTER],
        WRITE: [UserPermission.CAN_VIEW_CHARACTER, UserPermission.CAN_EDIT_CHARACTER]
    }
};

export function toUserPermissions(permissions: Permission[]): UserPermission[] {
    return permissions.flatMap(({ scope, access }) => userPermissions[scope][access]);
}
