export const PermissionScope = {
    CHARACTER: 'CHARACTER'
} as const;

export type PermissionScope = keyof typeof PermissionScope;

export const AccessLevel = {
    VIEW: 'VIEW',
    WRITE: 'WRITE'
} as const;

export type AccessLevel = keyof typeof AccessLevel;

export interface Permission {
    scope: PermissionScope,
    access: AccessLevel
}
