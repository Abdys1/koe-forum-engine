import { AccessLevel, Permission, PermissionScope } from "@src/components/permission/models/permission";
import { PermissionRepository } from "@src/components/permission/repositories/types";
import { DbClient } from "@src/prisma-client";

export default class PermissionRepositoryImpl implements PermissionRepository {
    constructor(private readonly db: DbClient) {}

    public async findAccessByUserIdAndScope(userId: number, scope: PermissionScope): Promise<AccessLevel | null> {
        const rolePermission = await this.db.rolePermission.findFirst({
            select: { access: true },
            where: { scope, role: { characters: { some: { activeForUser: { is: { id: userId } } } } } }
        });
        return rolePermission?.access ?? null;
    }

    public async findAllByUserId(userId: number): Promise<Permission[]> {
        return this.db.rolePermission.findMany({
            select: { scope: true, access: true },
            where: { role: { characters: { some: { activeForUser: { is: { id: userId } } } } } }
        });
    }
}
