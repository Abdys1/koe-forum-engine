import type { Equipment } from "@/lib/api/equipment/types";
import type { components, paths } from "@/lib/api/schema";

type CreateCharacterRequestBody = paths["/characters"]["post"]["requestBody"]["content"]["multipart/form-data"];

export type Sex = CreateCharacterRequestBody["sex"];

export const Sex = {
    MALE: 1,
    FEMALE: 2
} as const satisfies Record<string, Sex>;

export type CreateCharacterRequest = Omit<CreateCharacterRequestBody, "equipmentIds[]"> & {
    equipmentIds: number[]
};

export type CharacterDetails = components["schemas"]["Character"];

export type CharacterSheetDetails = components["schemas"]["CharacterDetails"];

export type UpdateCharacterRequest = paths["/characters/{id}"]["patch"]["requestBody"]["content"]["application/json"];

export type ErrorCode = components["schemas"]["ErrorCode"];

export type ValidationErrors = components["schemas"]["ValidationErrors"];

export interface CharacterClient {
    create: (reqData: CreateCharacterRequest) => Promise<CharacterDetails>,
    validateName: (name: string) => Promise<void>,
    getById: (id: number) => Promise<CharacterSheetDetails | null>,
    update: (id: number, request: UpdateCharacterRequest) => Promise<CharacterSheetDetails>,
    getOwnCharacters: () => Promise<CharacterDetails[]>,
    getEquipment: (id: number) => Promise<Equipment[]>
};
