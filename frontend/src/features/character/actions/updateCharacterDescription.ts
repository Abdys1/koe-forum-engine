"use server"

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";

import { toCharacterDescription } from "@/features/character/model/character";
import {
    CharacterDescriptionField,
    toUpdateCharacterDescriptionRequest,
    toUpdateCharacterErrorCodes,
    UpdateCharacterDescriptionResult
} from "@/features/character/model/characterDescription";
import { UNAUTHORIZED, UNKNOWN_ERROR } from "@/features/character/model/createCharacter";
import { characterClient } from "@/lib/api/character";
import { ApiResponseError } from "@/lib/api/client/api-response.error";
import { config } from "@/lib/auth/auth";

export async function updateCharacterDescription(characterId: string, field: CharacterDescriptionField, value: string): Promise<UpdateCharacterDescriptionResult> {
    const session = await getServerSession(config);
    if (!session?.user?.accessToken || session.error) {
        return { success: false, errorCodes: [UNAUTHORIZED] };
    }

    try {
        const details = await characterClient.update(Number(characterId), toUpdateCharacterDescriptionRequest(field, value));
        revalidatePath(`/character/${characterId}`);
        return { success: true, description: toCharacterDescription(details) };
    } catch (error: unknown) {
        if (error instanceof ApiResponseError) {
            return { success: false, errorCodes: toUpdateCharacterErrorCodes(error.resp.status, error.body) };
        }
        console.error(error);
        return { success: false, errorCodes: [UNKNOWN_ERROR] };
    }
}
