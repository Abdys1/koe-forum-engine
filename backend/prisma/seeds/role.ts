import { AccessLevel, PermissionScope } from "@prisma/client";

import { db } from "./db";

const roles: { name: string, isDefault: boolean, permissions: { scope: PermissionScope, access: AccessLevel }[] }[] = [
	{ name: "Játékos", isDefault: true, permissions: [] },
	{ name: "Mesélő", isDefault: false, permissions: [{ scope: PermissionScope.CHARACTER, access: AccessLevel.WRITE }] },
	{ name: "Admin", isDefault: false, permissions: [{ scope: PermissionScope.CHARACTER, access: AccessLevel.WRITE }] },
];

export async function seedRoles() {
	for (const role of roles) {
		await db.role.upsert({
			where: { name: role.name },
			update: {},
			create: {
				name: role.name,
				isDefault: role.isDefault,
				permissions: { create: role.permissions },
			},
		});
	}
}
