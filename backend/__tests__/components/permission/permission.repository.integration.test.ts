import { AccessLevel, PermissionScope } from '@src/components/permission/models/permission';
import { db, permissionRepositories } from '@test/utils/test-container';
import { saveRaceToDb, saveTestUserToDb } from '@test/utils/test-data-generator';
import { describe, expect, it } from 'vitest';

describe('PermissionRepository', () => {
    const permissionRepository = permissionRepositories.get();

    describe('findAccessByUserIdAndScope()', () => {
        it('should return the access level of the role of the active character of the user in the scope', async () => {
            const user = await saveTestUserToDb();
            await saveActiveCharacterWithRole(user.id, `Mesélő ${user.username}`, [{ scope: PermissionScope.CHARACTER, access: AccessLevel.WRITE }]);

            expect(await permissionRepository.findAccessByUserIdAndScope(user.id, PermissionScope.CHARACTER)).toBe(AccessLevel.WRITE);
        });

        it('should return null when the role of the active character has no access in the scope', async () => {
            const user = await saveTestUserToDb();
            await saveActiveCharacterWithRole(user.id, `Játékos ${user.username}`, []);

            expect(await permissionRepository.findAccessByUserIdAndScope(user.id, PermissionScope.CHARACTER)).toBeNull();
        });

        it('should return null when only another user has access in the scope', async () => {
            const user = await saveTestUserToDb();
            const gameMaster = await saveTestUserToDb();
            await saveActiveCharacterWithRole(gameMaster.id, `Mesélő ${gameMaster.username}`, [{ scope: PermissionScope.CHARACTER, access: AccessLevel.WRITE }]);

            expect(await permissionRepository.findAccessByUserIdAndScope(user.id, PermissionScope.CHARACTER)).toBeNull();
        });

        it('should return null when only a not active character of the user has access in the scope', async () => {
            const user = await saveTestUserToDb();
            await saveActiveCharacterWithRole(user.id, `Mesélő ${user.username}`, [{ scope: PermissionScope.CHARACTER, access: AccessLevel.WRITE }]);
            await db.forumUser.update({ where: { id: user.id }, data: { activeCharacterId: null } });

            expect(await permissionRepository.findAccessByUserIdAndScope(user.id, PermissionScope.CHARACTER)).toBeNull();
        });

        it('should return null when the active character of the user has no role', async () => {
            const user = await saveTestUserToDb();
            const race = await saveRaceToDb();
            const character = await db.character.create({ data: { userId: user.id, name: `Karakter ${user.username}`, raceId: race.id, sex: 1, imageUrl: '/character.jpg' } });
            await db.forumUser.update({ where: { id: user.id }, data: { activeCharacterId: character.id } });

            expect(await permissionRepository.findAccessByUserIdAndScope(user.id, PermissionScope.CHARACTER)).toBeNull();
        });
    });

    describe('findAllByUserId()', () => {
        it('should return every permission of the role of the active character of the user', async () => {
            const user = await saveTestUserToDb();
            await saveActiveCharacterWithRole(user.id, `Mesélő ${user.username}`, [{ scope: PermissionScope.CHARACTER, access: AccessLevel.WRITE }]);

            expect(await permissionRepository.findAllByUserId(user.id)).toStrictEqual([{ scope: PermissionScope.CHARACTER, access: AccessLevel.WRITE }]);
        });

        it('should return an empty list when only a not active character of the user has permissions', async () => {
            const user = await saveTestUserToDb();
            await saveActiveCharacterWithRole(user.id, `Mesélő ${user.username}`, [{ scope: PermissionScope.CHARACTER, access: AccessLevel.WRITE }]);
            await db.forumUser.update({ where: { id: user.id }, data: { activeCharacterId: null } });

            expect(await permissionRepository.findAllByUserId(user.id)).toStrictEqual([]);
        });

        it('should return an empty list when only another user has permissions', async () => {
            const user = await saveTestUserToDb();
            const gameMaster = await saveTestUserToDb();
            await saveActiveCharacterWithRole(gameMaster.id, `Mesélő ${gameMaster.username}`, [{ scope: PermissionScope.CHARACTER, access: AccessLevel.WRITE }]);

            expect(await permissionRepository.findAllByUserId(user.id)).toStrictEqual([]);
        });
    });

    async function saveActiveCharacterWithRole(userId: number, roleName: string, permissions: { scope: PermissionScope, access: AccessLevel }[]): Promise<void> {
        const race = await saveRaceToDb();
        const role = await db.role.create({ data: { name: roleName, permissions: { create: permissions } } });
        const character = await db.character.create({
            data: { userId, name: `Karakter ${roleName}`, raceId: race.id, sex: 1, imageUrl: '/character.jpg', roleId: role.id }
        });
        await db.forumUser.update({ where: { id: userId }, data: { activeCharacterId: character.id } });
    }
});
