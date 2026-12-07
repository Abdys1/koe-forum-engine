import { AccessLevel } from "@src/components/permission/models/permission";
import { PermissionCheckResult } from "@src/components/permission/usecases/permission_check/types";

const accessResults: Record<AccessLevel, PermissionCheckResult> = {
    VIEW: PermissionCheckResult.CAN_VIEW,
    WRITE: PermissionCheckResult.CAN_WRITE
};

export function toPermissionCheckResult(access: AccessLevel | null): PermissionCheckResult {
    return access ? accessResults[access] : PermissionCheckResult.FORBIDDEN;
}
