import Role from "@src/components/permission/models/role";
import { RoleRepository } from "@src/components/permission/repositories/types";
import { DbClient } from "@src/prisma-client";

export default class RoleRepositoryImpl implements RoleRepository {
    constructor(private readonly db: DbClient) {}

    public async findDefault(): Promise<Role | null> {
        return this.db.role.findFirst({
            select: { id: true, name: true },
            where: { isDefault: true }
        });
    }
}
