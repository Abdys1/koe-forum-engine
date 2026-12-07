import { PermissionScope } from "@src/components/permission/models/permission";

export { PermissionScope };

export interface PermissionCheckUseCase {
    execute: (input: CheckPermissionInput) => Promise<CheckPermissionOutput>
}

export interface CheckPermissionInput {
    userId: number,
    scope: PermissionScope
}

export interface CheckPermissionOutput {
    status: PermissionCheckResult
}

export enum PermissionCheckResult {
    FORBIDDEN,
    CAN_VIEW,
    CAN_WRITE
}
