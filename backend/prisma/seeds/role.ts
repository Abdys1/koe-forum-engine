import { AccessLevel, PermissionScope } from "@prisma/client";

import { db } from "./db";

const roles: { name: string, permissions: { scope: PermissionScope, access: AccessLevel }[] }[] = [
	{ name: "Játékos", permissions: [] },
	{ name: "Mesélő", permissions: [{ scope: PermissionScope.CHARACTER, access: AccessLevel.WRITE }] },
	{ name: "Admin", permissions: [{ scope: PermissionScope.CHARACTER, access: AccessLevel.WRITE }] },
];

export async function seedRoles() {
	for (const role of roles) {
		await db.role.upsert({
			where: { name: role.name },
			update: {},
			create: {
				name: role.name,
				permissions: { create: role.permissions },
			},
		});
	}
}
