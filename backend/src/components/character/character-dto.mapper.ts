import { CharacterChanges } from "@src/components/character/models/character";
import { CharacterRegistrationRequestDto, CharacterUpdateRequestDto } from "@src/components/character/types";
import { CreateCharacterInput } from "@src/components/character/usecases/registration/types";
import { UploadedFile } from "@src/components/storage";

import { ValidateCharacterUpdateInput } from "./usecases/update_validator/types";

export default class CharacterRegistrationRequestMapper {
    static toCreateCharacterInput(user: { id: number, username: string }, dto: CharacterRegistrationRequestDto, image: Express.Multer.File): CreateCharacterInput {
        return {
            name: dto.name,
            owner: user,
            sex: dto.sex,
            raceId: dto.raceId,
            equipmentIds: CharacterRegistrationRequestMapper.toEquipmentIds(dto),
            image: CharacterRegistrationRequestMapper.toUploadedFile(image)
        };
    }

    static toValidateCharacterUpdateInput(user: { id: number, username: string }, dto: CharacterRegistrationRequestDto): ValidateCharacterUpdateInput {
        return {
            name: dto.name,
            owner: user,
            sex: dto.sex,
            raceId: dto.raceId,
            equipmentIds: CharacterRegistrationRequestMapper.toEquipmentIds(dto)
        };
    }

    static toCharacterChanges(dto: CharacterUpdateRequestDto): CharacterChanges {
        return {
            appearance: dto.appearance,
            backstory: dto.backstory,
            secrets: dto.secrets,
            notes: dto.notes
        };
    }

    private static toEquipmentIds(dto: CharacterRegistrationRequestDto): number[] {
        return dto.equipmentIds ?? [];
    }

    private static toUploadedFile(file: Express.Multer.File): UploadedFile {
        return {
            originalname: file.originalname,
            mimetype: file.mimetype,
            size: file.size,
            buffer: file.buffer
        };
    }
}
