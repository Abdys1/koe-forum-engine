import {
  CharacterRegistrationRequestDto,
  Sex,
} from "@src/components/character/types";
import { ErrorMessages } from "@src/messages";
import { DEFAULT_MAX_IMAGE_SIZE } from "@src/middlewares/image-upload.middleware";
import CharacterClient, { testImage } from "@test/clients/character-client";
import UserClient from "@test/clients/user-client";
import { db, uploadsDir } from "@test/utils/test-container";
import {
  saveDefaultRoleToDb,
  saveEquipmentListToDb,
  saveEquipmentToDb,
  saveEquipmentTypeToDb,
  saveRaceToDb,
  saveSlotToDb,
  saveTestUserToDb,
} from "@test/utils/test-data-generator";
import { assertFieldError } from "@test/utils/validator-test-helper";
import { existsSync, readdirSync, readFileSync } from "fs";
import { join } from "path";
import { Response } from "supertest";
import { beforeEach, describe, it } from "vitest";

interface EquipmentResponseItem {
  id: number;
  name: string;
  description: string;
  typeId: number;
}

describe("/api/characters", () => {
  let characterClient: CharacterClient;
  let userClient: UserClient;

  beforeAll(async () => {
    characterClient = new CharacterClient();
    userClient = new UserClient();
  });

  beforeEach(async () => {
    race = await saveRaceToDb();
    defaultRole = await saveDefaultRoleToDb();
  });

  describe("POST /", () => {
    it("when create a new character then should assign the default role to it", async () => {
      const user = await saveTestUserToDb();

      const createResp = await characterClient.createCharacter(user.username, characterReq());

      expect(createResp.status).toBe(200);
      expect((await db.character.findUnique({ where: { id: createResp.body.id } }))?.roleId).toBe(defaultRole.id);
    });

    it("when create a new character then should be in the user character list", async () => {
      const user = await saveTestUserToDb();
      const newCharacter = characterReq();

      const createResp = await characterClient.createCharacter(
        user.username,
        newCharacter,
      );

      expect(createResp.status).toBe(200);
      expect(createResp.body).toEqual(expect.objectContaining({
        id: expect.any(Number),
        name: newCharacter.name,
        sex: newCharacter.sex,
        race: { id: race.id, name: race.name },
        imageUrl: expect.any(String),
      }));
      await assertUserCharacterList(user.username, [newCharacter]);
    });

    it("when create a new character then should be only in user own character list", async () => {
      const user1 = await saveTestUserToDb();
      const user2 = await saveTestUserToDb();
      const newCharacter = characterReq();

      const createResp = await characterClient.createCharacter(
        user1.username,
        newCharacter,
      );

      expect(createResp.status).toBe(200);
      await assertUserCharacterList(user1.username, [newCharacter]);
      await assertUserCharacterList(user2.username, []);
    });

    it("when create character with equipment then the equipment should be assigned to it", async () => {
      const user = await saveTestUserToDb();
      const equipment = await saveEquipmentListToDb(2);
      const equipmentIds = equipment.map((item) => item.id);

      const createResp = await characterClient.createCharacter(user.username, characterReq({ equipmentIds }));

      expect(createResp.status).toBe(200);
      const stored = await getCharacterEquipment(user.username, await getCharacterIdOf(user.id));
      expect(stored.map((item) => item.id).sort()).toStrictEqual([...equipmentIds].sort());
    });

    it("when create character with an empty equipment id list then should save character without equipment", async () => {
      const user = await saveTestUserToDb();

      const createResp = await characterClient.createCharacter(user.username, characterReq({ equipmentIds: [] }));

      expect(createResp.status).toBe(200);
      expect(await getCharacterEquipment(user.username, await getCharacterIdOf(user.id))).toStrictEqual([]);
    });

    it("when create character without equipment id list then should save character without equipment", async () => {
      const user = await saveTestUserToDb();

      const createResp = await characterClient.createCharacter(user.username, characterReq());

      expect(createResp.status).toBe(200);
      expect(await getCharacterEquipment(user.username, await getCharacterIdOf(user.id))).toStrictEqual([]);
    });

    it("when create character with the same equipment twice then should store two assignments", async () => {
      const user = await saveTestUserToDb();
      const [potion, ring] = await saveEquipmentListToDb(2);

      const createResp = await characterClient.createCharacter(
        user.username,
        characterReq({ equipmentIds: [potion.id, potion.id, ring.id] }),
      );

      expect(createResp.status).toBe(200);
      const stored = await getCharacterEquipment(user.username, await getCharacterIdOf(user.id));
      expect(stored.map((item) => item.id).sort()).toStrictEqual([potion.id, potion.id, ring.id].sort());
    });

    it("when create character with the same equipment twice then should write two join rows", async () => {
      const user = await saveTestUserToDb();
      const potion = await saveEquipmentToDb();

      await characterClient.createCharacter(user.username, characterReq({ equipmentIds: [potion.id, potion.id] }));

      expect(await db.characterEquipment.count({ where: { equipmentId: potion.id } })).toBe(2);
    });

    it("when create character with many equipment of mixed types then should store all of them", async () => {
      const user = await saveTestUserToDb();
      const equipment = await saveEquipmentListToDb(12);

      const createResp = await characterClient.createCharacter(
        user.username,
        characterReq({ equipmentIds: equipment.map((item) => item.id) }),
      );

      expect(createResp.status).toBe(200);
      const stored = await getCharacterEquipment(user.username, await getCharacterIdOf(user.id));
      expect(stored.length).toBe(12);
      expect(new Set(stored.map((item) => item.typeId)).size).toBe(12);
    });

    it("when character already exists then should not be added", async () => {
      const user = await saveTestUserToDb();
      const user2 = await saveTestUserToDb();
      const newCharacter = characterReq();

      await characterClient.createCharacter(user.username, newCharacter);

      const createResp = await characterClient.createCharacter(
        user.username,
        newCharacter,
      );
      expect(createResp.status).toBe(409);
      expect(createResp.body).toStrictEqual({
        errorCode: ErrorMessages.CHARACTER_ALREADY_EXISTS,
      });
      await assertUserCharacterList(user.username, [newCharacter]);

      const anotherUserCreateResp = await characterClient.createCharacter(
        user2.username,
        newCharacter,
      );
      expect(anotherUserCreateResp.status).toBe(409);
      expect(anotherUserCreateResp.body).toStrictEqual({
        errorCode: ErrorMessages.CHARACTER_ALREADY_EXISTS,
      });
      await assertUserCharacterList(user2.username, []);
    });

    it("when try create character without character name then should return character name required error", async () => {
      const character = characterReq({ name: "" });
      const resp = await createCharacterToRandomUser(character);
      assertFieldError(resp, "name", [
        ErrorMessages.CHARACTER_NAME_INVALID_LENGTH,
      ]);
    });

    it("when try create character with too short character name then should return character name too short error", async () => {
      const character = characterReq({ name: "as" });
      const resp = await createCharacterToRandomUser(character);
      assertFieldError(resp, "name", [
        ErrorMessages.CHARACTER_NAME_INVALID_LENGTH,
      ]);
    });

    it("when try create character with too long character name then should return character name too long error", async () => {
      const character = characterReq({ name: "a".repeat(65) });
      const resp = await createCharacterToRandomUser(character);
      assertFieldError(resp, "name", [
        ErrorMessages.CHARACTER_NAME_INVALID_LENGTH,
      ]);
    });

    it("when try create character with invalid character name then should return character name invalid error", async () => {
      const character = characterReq({ name: "$Aragorn%" });
      const resp = await createCharacterToRandomUser(character);
      assertFieldError(resp, "name", [
        ErrorMessages.CHARACTER_NAME_INVALID_LETTERS,
      ]);
    });

    it("when try create character with invalid sex number then should return character sex invalid error", async () => {
      const character = characterReq();
      // @ts-expect-error tesztelni kell, hogy mi van ha nem jó érték jön
      character.sex = 3;
      const resp = await createCharacterToRandomUser(character);
      assertFieldError(resp, "sex", [ErrorMessages.CHARACTER_SEX_INVALID]);
    });

    it("when try create character with string sex then should return character sex invalid error", async () => {
      const character = characterReq();
      // @ts-expect-error tesztelni kell, hogy mi van ha nem jó érték jön
      character.sex = "INVALID_VALUE";
      const resp = await createCharacterToRandomUser(character);
      assertFieldError(resp, "sex", [ErrorMessages.CHARACTER_SEX_INVALID]);
    });

    it("when try create character without sex then should return character sex sex invalid error", async () => {
      const character = characterReq();
      // @ts-expect-error tesztelni kell, hogy mi van ha nem jön érték
      delete character.sex;
      const resp = await createCharacterToRandomUser(character);
      assertFieldError(resp, "sex", [ErrorMessages.CHARACTER_SEX_INVALID]);
    });

    it("when try create character without race then should return character race required error", async () => {
      const character = characterReq();
      // @ts-expect-error tesztelni kell, hogy mi van ha nem jön érték
      delete character.raceId;
      const resp = await createCharacterToRandomUser(character);
      assertFieldError(resp, "raceId", [ErrorMessages.CHARACTER_RACE_REQUIRED]);
    });

    it("when try create character with non-integer race id then should return character race id invalid error", async () => {
      // @ts-expect-error tesztelni kell, hogy mi van ha nem szám jön
      const resp = await createCharacterToRandomUser(characterReq({ raceId: "ember" }));
      assertFieldError(resp, "raceId", [ErrorMessages.CHARACTER_RACE_ID_INVALID]);
    });

    it("when try create character with not existent race then should return character race not exists error", async () => {
      const user = await saveTestUserToDb();
      const resp = await characterClient.createCharacter(user.username, characterReq({ raceId: race.id + 1000 }));

      expect(resp.status).toBe(422);
      expect(resp.body).toStrictEqual({ errorCode: ErrorMessages.CHARACTER_RACE_NOT_EXISTS });
      await assertUserCharacterList(user.username, []);
    });

    it("when try create character with non-existent equipment then should return equipment not exists error", async () => {
      const resp = await createCharacterToRandomUser(characterReq({ equipmentIds: [-1] }));

      expect(resp.status).toBe(422);
      expect(resp.body).toStrictEqual({ errorCode: ErrorMessages.EQUIPMENT_NOT_EXISTS });
    });

    it("when try create character with a non-existent equipment among duplicates then should return equipment not exists error", async () => {
      const potion = await saveEquipmentToDb();

      const resp = await createCharacterToRandomUser(characterReq({ equipmentIds: [potion.id, potion.id, -1] }));

      expect(resp.status).toBe(422);
      expect(resp.body).toStrictEqual({ errorCode: ErrorMessages.EQUIPMENT_NOT_EXISTS });
    });

    it("when try create character with non-existent equipment then should not save the character", async () => {
      const user = await saveTestUserToDb();

      await characterClient.createCharacter(user.username, characterReq({ equipmentIds: [-1] }));

      await assertUserCharacterList(user.username, []);
    });

    it("when try create character with a non-array equipment id list then should return equipment ids invalid error", async () => {
      const character = characterReq();
      // @ts-expect-error tesztelni kell, hogy mi van ha nem tömb jön
      character.equipmentIds = 5;

      const resp = await createCharacterToRandomUser(character);

      assertFieldError(resp, "equipmentIds", [ErrorMessages.CHARACTER_EQUIPMENT_IDS_INVALID]);
    });

    it("when try create character with a non-numeric equipment id then should return validation error", async () => {
      const character = characterReq();
      // @ts-expect-error tesztelni kell, hogy mi van ha nem szám elem jön
      character.equipmentIds = ["nem-szam"];

      const resp = await createCharacterToRandomUser(character);

      assertEquipmentIdsValidationError(resp);
    });

    it("when try create character with too many equipment ids then should return validation error", async () => {
      const potion = await saveEquipmentToDb();

      const resp = await createCharacterToRandomUser(characterReq({ equipmentIds: new Array(101).fill(potion.id) }));

      assertEquipmentIdsValidationError(resp);
    });

    it("when try create character without image then should return character image required error", async () => {
      const user = await saveTestUserToDb();

      const resp = await characterClient.createCharacter(user.username, characterReq(), null);

      assertFieldError(resp, "image", [ErrorMessages.CHARACTER_IMAGE_REQUIRED]);
    });

    it("when try create character with a non-image file then should return character image invalid type error", async () => {
      const user = await saveTestUserToDb();
      const textFile = testImage({ buffer: Buffer.from("hello"), filename: "aragorn.txt", contentType: "text/plain" });

      const resp = await characterClient.createCharacter(user.username, characterReq(), textFile);

      assertFieldError(resp, "image", [ErrorMessages.CHARACTER_IMAGE_INVALID_TYPE]);
    });

    it("when try create character with too large image then should return character image too large error", async () => {
      const user = await saveTestUserToDb();
      const largeImage = testImage({ buffer: Buffer.alloc(DEFAULT_MAX_IMAGE_SIZE + 1) });

      const resp = await characterClient.createCharacter(user.username, characterReq(), largeImage);

      assertFieldError(resp, "image", [ErrorMessages.CHARACTER_IMAGE_TOO_LARGE]);
    });

    it("when create a new character then should store its image", async () => {
      const user = await saveTestUserToDb();
      const image = testImage();

      await characterClient.createCharacter(user.username, characterReq(), image);

      const resp = await characterClient.getCharacters(user.username);
      const storedPath = join(uploadsDir, resp.body[0].imageUrl.replace("/.data/uploads/", ""));
      expect(readFileSync(storedPath)).toStrictEqual(image.buffer);
    });

    it("when try create an already existing character then should not store its image", async () => {
      const user = await saveTestUserToDb();
      await characterClient.createCharacter(user.username, characterReq());
      const storedImageCount = countStoredCharacterImages();

      const resp = await characterClient.createCharacter(user.username, characterReq());

      expect(resp.status).toBe(409);
      expect(countStoredCharacterImages()).toBe(storedImageCount);
    });

    it("when try create character with non-existent equipment then should not store its image", async () => {
      const storedImageCount = countStoredCharacterImages();

      const resp = await createCharacterToRandomUser(characterReq({ equipmentIds: [-1] }));

      expect(resp.status).toBe(422);
      expect(countStoredCharacterImages()).toBe(storedImageCount);
    });
  });

  describe("POST /validate-name", () => {
    it("when the name is free then should return no content", async () => {
      const user = await saveTestUserToDb();

      const resp = await characterClient.validateName(user.username, "Aragorn a Kósza");

      expect(resp.status).toBe(204);
    });

    it("when a character already has the name then should return conflict", async () => {
      const user = await saveTestUserToDb();
      await createCharacterOf(user);

      const resp = await characterClient.validateName(user.username, characterReq().name);

      expect(resp.status).toBe(409);
      expect(resp.body).toStrictEqual({ errorCode: ErrorMessages.CHARACTER_ALREADY_EXISTS });
    });

    it("when the name is invalid then should return the name validation errors", async () => {
      const user = await saveTestUserToDb();

      const resp = await characterClient.validateName(user.username, "$A");

      assertFieldError(resp, "name", [
        ErrorMessages.CHARACTER_NAME_INVALID_LENGTH,
        ErrorMessages.CHARACTER_NAME_INVALID_LETTERS,
      ]);
    });
  });

  describe("PUT /:id/equipment", () => {
    it("when set the equipment of the character then should return and store the new list", async () => {
      const user = await saveTestUserToDb();
      const equipment = await saveEquipmentListToDb(2);
      const characterId = await createCharacterOf(user);
      const equipmentIds = equipment.map((item) => item.id);

      const resp = await characterClient.setCharacterEquipment(user.username, characterId, equipmentIds);

      expect(resp.status).toBe(200);
      expect(resp.body.map((item: EquipmentResponseItem) => item.id).sort()).toStrictEqual([...equipmentIds].sort());
      const stored = await getCharacterEquipment(user.username, characterId);
      expect(stored.map((item) => item.id).sort()).toStrictEqual([...equipmentIds].sort());
    });

    it("when set the equipment again then the previous list should be replaced", async () => {
      const user = await saveTestUserToDb();
      const [potion, ring, sword] = await saveEquipmentListToDb(3);
      const characterId = await createCharacterOf(user);
      await characterClient.setCharacterEquipment(user.username, characterId, [potion.id, ring.id]);

      const resp = await characterClient.setCharacterEquipment(user.username, characterId, [sword.id]);

      expect(resp.status).toBe(200);
      const stored = await getCharacterEquipment(user.username, characterId);
      expect(stored.map((item) => item.id)).toStrictEqual([sword.id]);
    });

    it("when set an empty list then every equipment should be removed", async () => {
      const user = await saveTestUserToDb();
      const potion = await saveEquipmentToDb();
      const characterId = await createCharacterOf(user);
      await characterClient.setCharacterEquipment(user.username, characterId, [potion.id]);

      const resp = await characterClient.setCharacterEquipment(user.username, characterId, []);

      expect(resp.status).toBe(200);
      expect(resp.body).toStrictEqual([]);
      expect(await db.characterEquipment.count({ where: { characterId } })).toBe(0);
    });

    it("when set the same equipment twice then should store two assignments", async () => {
      const user = await saveTestUserToDb();
      const [potion, ring] = await saveEquipmentListToDb(2);
      const characterId = await createCharacterOf(user);

      const resp = await characterClient.setCharacterEquipment(user.username, characterId, [potion.id, potion.id, ring.id]);

      expect(resp.status).toBe(200);
      const stored = await getCharacterEquipment(user.username, characterId);
      expect(stored.map((item) => item.id).sort()).toStrictEqual([potion.id, potion.id, ring.id].sort());
    });

    it("when set the same equipment twice then should write two join rows", async () => {
      const user = await saveTestUserToDb();
      const potion = await saveEquipmentToDb();
      const characterId = await createCharacterOf(user);

      await characterClient.setCharacterEquipment(user.username, characterId, [potion.id, potion.id]);

      expect(await db.characterEquipment.count({ where: { equipmentId: potion.id } })).toBe(2);
    });

    it("when set five of the same equipment then should store five assignments", async () => {
      const user = await saveTestUserToDb();
      const potion = await saveEquipmentToDb();
      const characterId = await createCharacterOf(user);

      const resp = await characterClient.setCharacterEquipment(user.username, characterId, new Array(5).fill(potion.id));

      expect(resp.status).toBe(200);
      expect((await getCharacterEquipment(user.username, characterId)).length).toBe(5);
    });

    it("when set many equipment of mixed types then should store all of them", async () => {
      const user = await saveTestUserToDb();
      const equipment = await saveEquipmentListToDb(12);
      const characterId = await createCharacterOf(user);

      const resp = await characterClient.setCharacterEquipment(user.username, characterId, equipment.map((item) => item.id));

      expect(resp.status).toBe(200);
      const stored = await getCharacterEquipment(user.username, characterId);
      expect(stored.length).toBe(12);
      expect(new Set(stored.map((item) => item.typeId)).size).toBe(12);
    });

    it("when set the equipment then the response should contain the type of every equipment", async () => {
      const user = await saveTestUserToDb();
      const type = await saveEquipmentTypeToDb("Bájital");
      const potion = await saveEquipmentToDb({ name: "Gyógyító ital", description: "Gyógyít", typeId: type.id });
      const characterId = await createCharacterOf(user);

      const resp = await characterClient.setCharacterEquipment(user.username, characterId, [potion.id]);

      expect(resp.status).toBe(200);
      expect(resp.body.length).toBe(1);
      expect(resp.body[0].id).toBe(potion.id);
      expect(resp.body[0].name).toBe("Gyógyító ital");
      expect(resp.body[0].description).toBe("Gyógyít");
      expect(resp.body[0].typeId).toBe(type.id);
    });

    it("when the character belongs to another user then should return character not owned error", async () => {
      const owner = await saveTestUserToDb();
      const otherUser = await saveTestUserToDb();
      const potion = await saveEquipmentToDb();
      const characterId = await createCharacterOf(owner);

      const resp = await characterClient.setCharacterEquipment(otherUser.username, characterId, [potion.id]);

      expect(resp.status).toBe(403);
      expect(resp.body).toStrictEqual({ errorCode: ErrorMessages.CHARACTER_NOT_OWNED });
      expect(await db.characterEquipment.count({ where: { characterId } })).toBe(0);
    });

    it("when the character does not exist then should return character not exists error", async () => {
      const user = await saveTestUserToDb();

      const resp = await characterClient.setCharacterEquipment(user.username, 999999, []);

      expect(resp.status).toBe(404);
      expect(resp.body).toStrictEqual({ errorCode: ErrorMessages.CHARACTER_NOT_EXISTS });
    });

    it("when the id is not an integer then should return validation error", async () => {
      const user = await saveTestUserToDb();

      const resp = await characterClient.setCharacterEquipment(user.username, "nem-szam", []);

      expect(resp.status).toBe(400);
    });

    it("when set non-existent equipment then should return equipment not exists error", async () => {
      const user = await saveTestUserToDb();
      const characterId = await createCharacterOf(user);

      const resp = await characterClient.setCharacterEquipment(user.username, characterId, [-1]);

      expect(resp.status).toBe(422);
      expect(resp.body).toStrictEqual({ errorCode: ErrorMessages.EQUIPMENT_NOT_EXISTS });
    });

    it("when set a non-existent equipment among duplicates then should return equipment not exists error", async () => {
      const user = await saveTestUserToDb();
      const potion = await saveEquipmentToDb();
      const characterId = await createCharacterOf(user);

      const resp = await characterClient.setCharacterEquipment(user.username, characterId, [potion.id, potion.id, -1]);

      expect(resp.status).toBe(422);
      expect(resp.body).toStrictEqual({ errorCode: ErrorMessages.EQUIPMENT_NOT_EXISTS });
    });

    it("when set non-existent equipment then the previous equipment should be kept", async () => {
      const user = await saveTestUserToDb();
      const potion = await saveEquipmentToDb();
      const characterId = await createCharacterOf(user);
      await characterClient.setCharacterEquipment(user.username, characterId, [potion.id]);

      await characterClient.setCharacterEquipment(user.username, characterId, [-1]);

      const stored = await getCharacterEquipment(user.username, characterId);
      expect(stored.map((item) => item.id)).toStrictEqual([potion.id]);
    });

    it("when the equipment id list is missing then should return equipment ids invalid error", async () => {
      const user = await saveTestUserToDb();
      const characterId = await createCharacterOf(user);

      const resp = await characterClient.setCharacterEquipment(user.username, characterId, undefined);

      assertFieldError(resp, "equipmentIds", [ErrorMessages.CHARACTER_EQUIPMENT_IDS_INVALID]);
    });

    it("when the equipment id list is not an array then should return equipment ids invalid error", async () => {
      const user = await saveTestUserToDb();
      const characterId = await createCharacterOf(user);

      const resp = await characterClient.setCharacterEquipment(user.username, characterId, 5);

      assertFieldError(resp, "equipmentIds", [ErrorMessages.CHARACTER_EQUIPMENT_IDS_INVALID]);
    });

    it("when an equipment id is not numeric then should return validation error", async () => {
      const user = await saveTestUserToDb();
      const characterId = await createCharacterOf(user);

      const resp = await characterClient.setCharacterEquipment(user.username, characterId, ["nem-szam"]);

      assertEquipmentIdsValidationError(resp);
    });

    it("when there are too many equipment ids then should return validation error", async () => {
      const user = await saveTestUserToDb();
      const potion = await saveEquipmentToDb();
      const characterId = await createCharacterOf(user);

      const resp = await characterClient.setCharacterEquipment(user.username, characterId, new Array(101).fill(potion.id));

      assertEquipmentIdsValidationError(resp);
    });
  });

  describe("slot capacity", () => {
    it("when equipment is within its slot capacity then the equipment should be set", async () => {
      const slot = await saveSlotToDb({ maxCapacity: 2 });
      const type = await saveEquipmentTypeToDb(undefined, slot.id);
      const equipment = await saveEquipmentListToDb(2, type.id);
      const equipmentIds = equipment.map((item) => item.id);

      const resp = await setEquipmentOfNewCharacter(equipmentIds);

      expect(resp.status).toBe(200);
    });

    it("when equipment exceeds its slot capacity then should return slot capacity exceeded error", async () => {
      const slot = await saveSlotToDb({ maxCapacity: 2 });
      const type = await saveEquipmentTypeToDb(undefined, slot.id);
      const equipment = await saveEquipmentListToDb(3, type.id);
      const equipmentIds = equipment.map((item) => item.id);

      const resp = await setEquipmentOfNewCharacter(equipmentIds);

      expect(resp.status).toBe(422);
      expect(resp.body).toStrictEqual({
        errorCode: ErrorMessages.CHARACTER_SLOT_CAPACITY_EXCEEDED,
      });
    });

    it("when equipment exceeds its slot capacity then should not save the equipment", async () => {
      const slot = await saveSlotToDb({ maxCapacity: 1 });
      const type = await saveEquipmentTypeToDb(undefined, slot.id);
      const equipment = await saveEquipmentListToDb(2, type.id);
      const equipmentIds = equipment.map((item) => item.id);

      const user = await saveTestUserToDb();
      const characterId = await createCharacterOf(user);

      await characterClient.setCharacterEquipment(user.username, characterId, equipmentIds);

      expect(await db.characterEquipment.count({ where: { characterId } })).toBe(0);
    });

    it("when the same equipment repeated exceeds its slot capacity then should return slot capacity exceeded error", async () => {
      const slot = await saveSlotToDb({ maxCapacity: 2 });
      const type = await saveEquipmentTypeToDb(undefined, slot.id);
      const potion = await saveEquipmentToDb({ typeId: type.id });
      const equipmentIds = [potion.id, potion.id, potion.id];

      const resp = await setEquipmentOfNewCharacter(equipmentIds);

      expect(resp.status).toBe(422);
      expect(resp.body).toStrictEqual({
        errorCode: ErrorMessages.CHARACTER_SLOT_CAPACITY_EXCEEDED,
      });
    });

    it("when equipment with a slot cost above one is combined with another item then it should count accordingly toward the capacity", async () => {
      const slot = await saveSlotToDb({ maxCapacity: 2 });
      const type = await saveEquipmentTypeToDb(undefined, slot.id);
      const twoHanded = await saveEquipmentToDb({ typeId: type.id, slotCost: 2 });
      const oneHanded = await saveEquipmentToDb({ typeId: type.id, slotCost: 1 });
      const equipmentIds = [twoHanded.id, oneHanded.id];

      const resp = await setEquipmentOfNewCharacter(equipmentIds);

      expect(resp.status).toBe(422);
      expect(resp.body).toStrictEqual({
        errorCode: ErrorMessages.CHARACTER_SLOT_CAPACITY_EXCEEDED,
      });
    });

    it("when two different equipment types share the same slot then their slot costs pool together", async () => {
      const slot = await saveSlotToDb({ maxCapacity: 2 });
      const primaryWeaponType = await saveEquipmentTypeToDb(undefined, slot.id);
      const secondaryWeaponType = await saveEquipmentTypeToDb(undefined, slot.id);
      const sword = await saveEquipmentToDb({ typeId: primaryWeaponType.id, slotCost: 1 });
      const dagger = await saveEquipmentToDb({ typeId: secondaryWeaponType.id, slotCost: 1 });
      const equipmentIds = [sword.id, dagger.id];

      const resp = await setEquipmentOfNewCharacter(equipmentIds);

      expect(resp.status).toBe(200);
    });

    it("when two different equipment types share the same slot then exceeding the pooled capacity is rejected", async () => {
      const slot = await saveSlotToDb({ maxCapacity: 2 });
      const primaryWeaponType = await saveEquipmentTypeToDb(undefined, slot.id);
      const secondaryWeaponType = await saveEquipmentTypeToDb(undefined, slot.id);
      const sword = await saveEquipmentToDb({ typeId: primaryWeaponType.id, slotCost: 1 });
      const axe = await saveEquipmentToDb({ typeId: primaryWeaponType.id, slotCost: 1 });
      const dagger = await saveEquipmentToDb({ typeId: secondaryWeaponType.id, slotCost: 1 });
      const equipmentIds = [sword.id, axe.id, dagger.id];

      const resp = await setEquipmentOfNewCharacter(equipmentIds);

      expect(resp.status).toBe(422);
      expect(resp.body).toStrictEqual({
        errorCode: ErrorMessages.CHARACTER_SLOT_CAPACITY_EXCEEDED,
      });
    });

    it("when the initial equipment of a new character exceeds its slot capacity then should return slot capacity exceeded error", async () => {
      const slot = await saveSlotToDb({ maxCapacity: 2 });
      const type = await saveEquipmentTypeToDb(undefined, slot.id);
      const equipment = await saveEquipmentListToDb(3, type.id);

      const resp = await createCharacterToRandomUser(characterReq({ equipmentIds: equipment.map((item) => item.id) }));

      expect(resp.status).toBe(422);
      expect(resp.body).toStrictEqual({ errorCode: ErrorMessages.CHARACTER_SLOT_CAPACITY_EXCEEDED });
    });

    it("when the initial equipment of a new character exceeds its slot capacity then should not save the character", async () => {
      const user = await saveTestUserToDb();
      const slot = await saveSlotToDb({ maxCapacity: 1 });
      const type = await saveEquipmentTypeToDb(undefined, slot.id);
      const equipment = await saveEquipmentListToDb(2, type.id);

      await characterClient.createCharacter(user.username, characterReq({ equipmentIds: equipment.map((item) => item.id) }));

      await assertUserCharacterList(user.username, []);
    });

    it("when the initial equipment of a new character is within its slot capacity then the character should be created", async () => {
      const slot = await saveSlotToDb({ maxCapacity: 2 });
      const type = await saveEquipmentTypeToDb(undefined, slot.id);
      const equipment = await saveEquipmentListToDb(2, type.id);

      const resp = await createCharacterToRandomUser(characterReq({ equipmentIds: equipment.map((item) => item.id) }));

      expect(resp.status).toBe(200);
    });

    it("when an equipment type has no slot then there should be no capacity limit on it", async () => {
      const equipment = await saveEquipmentListToDb(5);
      const equipmentIds = equipment.map((item) => item.id);

      const resp = await setEquipmentOfNewCharacter(equipmentIds);

      expect(resp.status).toBe(200);
    });
  });

  describe("GET /:id", () => {
    it("when the character exists then should return it with the id and name of its race", async () => {
      const owner = await saveTestUserToDb();
      const characterId = await createActiveCharacterOf(owner);

      const resp = await characterClient.getCharacter(owner.username, characterId);

      expect(resp.status).toBe(200);
      expect(resp.body).toStrictEqual({
        id: characterId,
        name: characterReq().name,
        sex: characterReq().sex,
        race: { id: race.id, name: race.name },
        imageUrl: expect.any(String),
        appearance: null,
        backstory: null,
        secrets: null,
        notes: null,
      });
    });

    it("when another user requests the character then should return only its public description fields", async () => {
      const owner = await saveTestUserToDb();
      const otherUser = await saveTestUserToDb();
      const characterId = await createActiveCharacterOf(owner);
      await characterClient.updateCharacter(owner.username, characterId, fullDescription());

      const resp = await characterClient.getCharacter(otherUser.username, characterId);

      expect(resp.status).toBe(200);
      expect(resp.body.appearance).toBe(APPEARANCE);
      expect(resp.body).not.toHaveProperty("backstory");
      expect(resp.body).not.toHaveProperty("secrets");
      expect(resp.body).not.toHaveProperty("notes");
    });

    it("when the owner requests a not active character then should return only its public description fields", async () => {
      const owner = await saveTestUserToDb();
      const characterId = await createCharacterOf(owner);

      const resp = await characterClient.getCharacter(owner.username, characterId);

      expect(resp.status).toBe(200);
      expect(resp.body).not.toHaveProperty("backstory");
      expect(resp.body).not.toHaveProperty("secrets");
      expect(resp.body).not.toHaveProperty("notes");
    });
  });

  describe("PATCH /:id", () => {
    it("when set every description field then should return and store them", async () => {
      const owner = await saveTestUserToDb();
      const characterId = await createActiveCharacterOf(owner);

      const resp = await characterClient.updateCharacter(owner.username, characterId, fullDescription());

      expect(resp.status).toBe(200);
      expect(resp.body).toEqual(expect.objectContaining({ id: characterId, ...fullDescription() }));
      const stored = await characterClient.getCharacter(owner.username, characterId);
      expect(stored.body).toEqual(expect.objectContaining(fullDescription()));
    });

    it("when set one description field then the others should be kept", async () => {
      const owner = await saveTestUserToDb();
      const characterId = await createActiveCharacterOf(owner);
      await characterClient.updateCharacter(owner.username, characterId, fullDescription());

      const resp = await characterClient.updateCharacter(owner.username, characterId, { notes: "Új jegyzet" });

      expect(resp.status).toBe(200);
      expect(resp.body).toEqual(expect.objectContaining({ ...fullDescription(), notes: "Új jegyzet" }));
    });

    it("when set a description field surrounded by whitespace then should store it trimmed", async () => {
      const owner = await saveTestUserToDb();
      const characterId = await createActiveCharacterOf(owner);

      const resp = await characterClient.updateCharacter(owner.username, characterId, { backstory: "  Északon nőtt fel.\n " });

      expect(resp.status).toBe(200);
      expect(resp.body.backstory).toBe("Északon nőtt fel.");
    });

    it("when set a private description field to null then should clear it", async () => {
      const owner = await saveTestUserToDb();
      const characterId = await createActiveCharacterOf(owner);
      await characterClient.updateCharacter(owner.username, characterId, fullDescription());

      const resp = await characterClient.updateCharacter(owner.username, characterId, { backstory: null, secrets: null, notes: null });

      expect(resp.status).toBe(200);
      expect(resp.body).toEqual(expect.objectContaining({ appearance: APPEARANCE, backstory: null, secrets: null, notes: null }));
    });

    it("when set an empty private description field then should return description empty error and keep the description", async () => {
      const owner = await saveTestUserToDb();
      const characterId = await createActiveCharacterOf(owner);
      await characterClient.updateCharacter(owner.username, characterId, fullDescription());

      const resp = await characterClient.updateCharacter(owner.username, characterId, { backstory: " ", secrets: "", notes: "\n" });

      assertFieldError(resp, "backstory", [ErrorMessages.CHARACTER_DESCRIPTION_EMPTY]);
      assertFieldError(resp, "secrets", [ErrorMessages.CHARACTER_DESCRIPTION_EMPTY]);
      assertFieldError(resp, "notes", [ErrorMessages.CHARACTER_DESCRIPTION_EMPTY]);
      const stored = await characterClient.getCharacter(owner.username, characterId);
      expect(stored.body).toEqual(expect.objectContaining(fullDescription()));
    });

    it("when set the appearance to null then should return description invalid error and keep it", async () => {
      const owner = await saveTestUserToDb();
      const characterId = await createActiveCharacterOf(owner);
      await characterClient.updateCharacter(owner.username, characterId, { appearance: APPEARANCE });

      const resp = await characterClient.updateCharacter(owner.username, characterId, { appearance: null });

      assertFieldError(resp, "appearance", [ErrorMessages.CHARACTER_DESCRIPTION_INVALID]);
      const stored = await characterClient.getCharacter(owner.username, characterId);
      expect(stored.body.appearance).toBe(APPEARANCE);
    });

    it("when clear the appearance then should return appearance invalid length error and keep it", async () => {
      const owner = await saveTestUserToDb();
      const characterId = await createActiveCharacterOf(owner);
      await characterClient.updateCharacter(owner.username, characterId, { appearance: APPEARANCE });

      const resp = await characterClient.updateCharacter(owner.username, characterId, { appearance: "" });

      assertFieldError(resp, "appearance", [ErrorMessages.CHARACTER_APPEARANCE_INVALID_LENGTH]);
      const stored = await characterClient.getCharacter(owner.username, characterId);
      expect(stored.body.appearance).toBe(APPEARANCE);
    });

    it("when the appearance is too short after trimming then should return appearance invalid length error", async () => {
      const owner = await saveTestUserToDb();
      const characterId = await createActiveCharacterOf(owner);

      const resp = await characterClient.updateCharacter(owner.username, characterId, { appearance: ` ${"a".repeat(199)} ` });

      assertFieldError(resp, "appearance", [ErrorMessages.CHARACTER_APPEARANCE_INVALID_LENGTH]);
    });

    it("when the appearance is too long then should return appearance invalid length error", async () => {
      const owner = await saveTestUserToDb();
      const characterId = await createActiveCharacterOf(owner);

      const resp = await characterClient.updateCharacter(owner.username, characterId, { appearance: "a".repeat(4001) });

      assertFieldError(resp, "appearance", [ErrorMessages.CHARACTER_APPEARANCE_INVALID_LENGTH]);
    });

    it("when the appearance has the maximal length then should store it", async () => {
      const owner = await saveTestUserToDb();
      const characterId = await createActiveCharacterOf(owner);

      const resp = await characterClient.updateCharacter(owner.username, characterId, { appearance: "a".repeat(4000) });

      expect(resp.status).toBe(200);
    });

    it("when the private description fields are too long then should return the too long errors", async () => {
      const owner = await saveTestUserToDb();
      const characterId = await createActiveCharacterOf(owner);
      const tooLong = "a".repeat(20001);

      const resp = await characterClient.updateCharacter(owner.username, characterId, { backstory: tooLong, secrets: tooLong, notes: tooLong });

      assertFieldError(resp, "backstory", [ErrorMessages.CHARACTER_BACKSTORY_TOO_LONG]);
      assertFieldError(resp, "secrets", [ErrorMessages.CHARACTER_SECRETS_TOO_LONG]);
      assertFieldError(resp, "notes", [ErrorMessages.CHARACTER_NOTES_TOO_LONG]);
    });

    it("when a private description field has the maximal length then should store it", async () => {
      const owner = await saveTestUserToDb();
      const characterId = await createActiveCharacterOf(owner);

      const resp = await characterClient.updateCharacter(owner.username, characterId, { backstory: "a".repeat(20000) });

      expect(resp.status).toBe(200);
    });

    it("when a description field is not a string then should return description invalid error", async () => {
      const owner = await saveTestUserToDb();
      const characterId = await createActiveCharacterOf(owner);

      const resp = await characterClient.updateCharacter(owner.username, characterId, { notes: 42 });

      assertFieldError(resp, "notes", [ErrorMessages.CHARACTER_DESCRIPTION_INVALID]);
    });

    it("when no description field is given then should return changes empty error", async () => {
      const owner = await saveTestUserToDb();
      const characterId = await createActiveCharacterOf(owner);

      const resp = await characterClient.updateCharacter(owner.username, characterId, { name: "Más név" });

      assertFieldError(resp, "", [ErrorMessages.CHARACTER_CHANGES_EMPTY]);
    });

    it("when the character is not the active character of the owner then should return character modification forbidden error and keep the description", async () => {
      const owner = await saveTestUserToDb();
      const characterId = await createCharacterOf(owner);

      const resp = await characterClient.updateCharacter(owner.username, characterId, { notes: "Jegyzet" });

      expect(resp.status).toBe(403);
      expect(resp.body).toStrictEqual({ errorCode: ErrorMessages.CHARACTER_MODIFICATION_FORBIDDEN });
      expect((await db.character.findUnique({ where: { id: characterId } }))?.notes).toBeNull();
    });

    it("when the character belongs to another user then should return character modification forbidden error and keep the description", async () => {
      const owner = await saveTestUserToDb();
      const otherUser = await saveTestUserToDb();
      const characterId = await createActiveCharacterOf(owner);

      const resp = await characterClient.updateCharacter(otherUser.username, characterId, { notes: "Idegen jegyzet" });

      expect(resp.status).toBe(403);
      expect(resp.body).toStrictEqual({ errorCode: ErrorMessages.CHARACTER_MODIFICATION_FORBIDDEN });
      expect((await db.character.findUnique({ where: { id: characterId } }))?.notes).toBeNull();
    });

    it("when the character does not exist then should return character not exists error", async () => {
      const user = await saveTestUserToDb();

      const resp = await characterClient.updateCharacter(user.username, 999999, { notes: "Jegyzet" });

      expect(resp.status).toBe(404);
      expect(resp.body).toStrictEqual({ errorCode: ErrorMessages.CHARACTER_NOT_EXISTS });
    });

    it("when the id is not an integer then should return validation error", async () => {
      const user = await saveTestUserToDb();

      const resp = await characterClient.updateCharacter(user.username, "abc", { notes: "Jegyzet" });

      assertFieldError(resp, "id", [ErrorMessages.CHARACTER_NOT_EXISTS]);
    });
  });

  describe("GET /:id/equipment", () => {
    it("when the character belongs to another user then should still return its equipment", async () => {
      const owner = await saveTestUserToDb();
      const otherUser = await saveTestUserToDb();
      const equipment = await saveEquipmentListToDb(2);
      const characterId = await createCharacterOf(owner);
      await characterClient.setCharacterEquipment(owner.username, characterId, equipment.map((item) => item.id));

      const resp = await characterClient.getCharacterEquipment(otherUser.username, characterId);

      expect(resp.status).toBe(200);
      expect(
        resp.body.map((item: EquipmentResponseItem) => item.id).sort(),
      ).toStrictEqual(equipment.map((item) => item.id).sort());
    });

    it("when the character has equipment then should return the equipment without assignment ids", async () => {
      const user = await saveTestUserToDb();
      const potion = await saveEquipmentToDb();
      const characterId = await createCharacterOf(user);
      await characterClient.setCharacterEquipment(user.username, characterId, [potion.id, potion.id]);

      const resp = await characterClient.getCharacterEquipment(user.username, characterId);

      expect(resp.status).toBe(200);
      expect(resp.body.map((item: EquipmentResponseItem) => item.id)).toStrictEqual([potion.id, potion.id]);
      for (const item of resp.body) {
        expect(item).not.toHaveProperty("assignmentId");
      }
    });

    it("when the character does not exist then should return character not exists error", async () => {
      const user = await saveTestUserToDb();

      const resp = await characterClient.getCharacterEquipment(
        user.username,
        999999,
      );

      expect(resp.status).toBe(404);
      expect(resp.body.errorCode).toBe(ErrorMessages.CHARACTER_NOT_EXISTS);
    });

    it("when the id is not an integer then should return validation error", async () => {
      const user = await saveTestUserToDb();

      const resp = await characterClient.getCharacterEquipment(
        user.username,
        "nem-szam",
      );

      expect(resp.status).toBe(400);
    });
  });

  describe("DELETE /:id", () => {
    it("when a character is deleted then all of its equipment assignments are removed", async () => {
      const user = await saveTestUserToDb();
      const potion = await saveEquipmentToDb();
      const characterId = await createCharacterOf(user);
      await characterClient.setCharacterEquipment(user.username, characterId, [potion.id, potion.id, potion.id]);
      expect(
        await db.characterEquipment.count({ where: { characterId: characterId } }),
      ).toBe(3);

      await db.character.delete({ where: { id: characterId } });

      expect(
        await db.characterEquipment.count({ where: { characterId: characterId } }),
      ).toBe(0);
      expect(await db.equipment.count({ where: { id: potion.id } })).toBe(1);
    });
  });

  async function createCharacterToRandomUser(
    req: CharacterRegistrationRequestDto,
  ): Promise<Response> {
    const user = await saveTestUserToDb();
    return characterClient.createCharacter(user.username, req);
  }

  async function createCharacterOf(user: { id: number; username: string }): Promise<number> {
    const resp = await characterClient.createCharacter(user.username, characterReq());
    expect(resp.status).toBe(200);
    return getCharacterIdOf(user.id);
  }

  async function createActiveCharacterOf(user: { id: number; username: string }): Promise<number> {
    const characterId = await createCharacterOf(user);
    const resp = await userClient.setActiveCharacter(user.username, characterId);
    expect(resp.status).toBe(204);
    return characterId;
  }

  async function getCharacterIdOf(userId: number): Promise<number> {
    const character = await db.character.findFirstOrThrow({ where: { userId } });
    return character.id;
  }

  async function setEquipmentOfNewCharacter(equipmentIds: number[]): Promise<Response> {
    const user = await saveTestUserToDb();
    const characterId = await createCharacterOf(user);
    return characterClient.setCharacterEquipment(user.username, characterId, equipmentIds);
  }

  async function getCharacterEquipment(
    username: string,
    characterId: number,
  ): Promise<EquipmentResponseItem[]> {
    const resp = await characterClient.getCharacterEquipment(username, characterId);
    expect(resp.status).toBe(200);
    return resp.body;
  }

  async function assertUserCharacterList(
    username: string,
    expectedCharacters: CharacterRegistrationRequestDto[],
  ): Promise<void> {
    const resp = await characterClient.getCharacters(username);
    expect(resp.status).toBe(200);
    expect(resp.body).toBeInstanceOf(Array);
    expect(resp.body.length).toBe(expectedCharacters.length);
    for (let i = 0; i < expectedCharacters.length; i++) {
      const character = resp.body[i];
      const expectedCharacter = expectedCharacters[i];
      expect(character.id).toBeDefined();
      expect(character.name).toBe(expectedCharacter.name);
      expect(character.sex).toBe(expectedCharacter.sex);
      expect(character.race).toStrictEqual({ id: expectedCharacter.raceId, name: race.name });
      expect(character.imageUrl).toMatch(/^\/\.data\/uploads\/characters\/[0-9a-f-]{36}\.png$/);
      expect(character).not.toHaveProperty("equipment");
    }
  }

  function countStoredCharacterImages(): number {
    const directory = join(uploadsDir, "characters");
    return existsSync(directory) ? readdirSync(directory).length : 0;
  }

  function assertEquipmentIdsValidationError(resp: Response): void {
    expect(resp.status).toBe(400);
    expect(resp.body).toHaveProperty("errors");
    const equipmentIdErrors = resp.body.errors.filter(
      (error: { path: string }) => error.path.startsWith("equipmentIds"),
    );
    expect(equipmentIdErrors.length).toBeGreaterThan(0);
  }
});

let race: { id: number, name: string };
let defaultRole: { id: number, name: string };

const APPEARANCE = "Magas, szikár alak, sötét köpenyben. ".repeat(6).trim();

function fullDescription() {
  return {
    appearance: APPEARANCE,
    backstory: "Északon nőtt fel, a kószák között.",
    secrets: "Ő a trón örököse.",
    notes: "Kardot kell javíttatni.",
  };
}

function characterReq(
  overrides: Partial<CharacterRegistrationRequestDto> = {},
): CharacterRegistrationRequestDto {
  return {
    name: "Aragorn a Kósza",
    sex: Sex.MALE,
    raceId: race.id,
    ...overrides,
  };
}
