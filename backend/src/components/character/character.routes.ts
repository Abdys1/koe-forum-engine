import { CharacterDescriptionLimits, Sex, UPDATABLE_CHARACTER_FIELDS } from "@src/components/character/types";
import { HttpMethod, RouterConfig } from "@src/components/routerconf/router-config";
import { Cradle } from "@src/container";
import { ErrorMessages } from "@src/messages";
import { createImageUploadMiddleware, ImageUploadError } from "@src/middlewares/image-upload.middleware";
import { body, param } from "express-validator";

const idValidation = param('id').isInt().withMessage(ErrorMessages.CHARACTER_NOT_EXISTS);

const nameValidation = body('name').isLength({ min: 3, max: 64 }).withMessage(ErrorMessages.CHARACTER_NAME_INVALID_LENGTH)
    .matches(/^[a-zA-ZaäáeëéiíoóöőuúüűAÄÁEÉËIÍOÓÖŐUÚÜŰ\s']*$/).withMessage(ErrorMessages.CHARACTER_NAME_INVALID_LETTERS);

const imageValidation = body('image').custom((_value, { req }) => {
    if (req.imageUploadError === ImageUploadError.INVALID_TYPE) {
        throw new Error(ErrorMessages.CHARACTER_IMAGE_INVALID_TYPE);
    }
    if (req.imageUploadError === ImageUploadError.TOO_LARGE) {
        throw new Error(ErrorMessages.CHARACTER_IMAGE_TOO_LARGE);
    }
    if (!req.file) {
        throw new Error(ErrorMessages.CHARACTER_IMAGE_REQUIRED);
    }
    return true;
});

const descriptionField = (field: string) =>
    body(field).optional().isString().withMessage(ErrorMessages.CHARACTER_DESCRIPTION_INVALID).bail().trim();

const clearableDescriptionField = (field: string, tooLongMessage: string) =>
    body(field).optional({ values: 'null' }).isString().withMessage(ErrorMessages.CHARACTER_DESCRIPTION_INVALID).bail().trim()
        .notEmpty().withMessage(ErrorMessages.CHARACTER_DESCRIPTION_EMPTY).bail()
        .isLength({ max: CharacterDescriptionLimits.DESCRIPTION_MAX_LENGTH }).withMessage(tooLongMessage);

const updateValidation = [
    body().custom((value) => UPDATABLE_CHARACTER_FIELDS.some((field) => value?.[field] !== undefined)).withMessage(ErrorMessages.CHARACTER_CHANGES_EMPTY),
    descriptionField('appearance')
        .isLength({ min: CharacterDescriptionLimits.APPEARANCE_MIN_LENGTH, max: CharacterDescriptionLimits.APPEARANCE_MAX_LENGTH })
        .withMessage(ErrorMessages.CHARACTER_APPEARANCE_INVALID_LENGTH),
    clearableDescriptionField('backstory', ErrorMessages.CHARACTER_BACKSTORY_TOO_LONG),
    clearableDescriptionField('secrets', ErrorMessages.CHARACTER_SECRETS_TOO_LONG),
    clearableDescriptionField('notes', ErrorMessages.CHARACTER_NOTES_TOO_LONG)
];

/**
 * @openapi
 * components:
 *   schemas:
 *     Character:
 *       type: object
 *       required: [id, name, sex, race, imageUrl]
 *       properties:
 *         id:
 *           type: integer
 *         name:
 *           type: string
 *         sex:
 *           type: integer
 *           enum: [1, 2]
 *           description: 1 = male, 2 = female (ISO/IEC 5218)
 *         race:
 *           type: object
 *           required: [id, name]
 *           properties:
 *             id:
 *               type: integer
 *             name:
 *               type: string
 *         imageUrl:
 *           type: string
 *     CharacterDetails:
 *       allOf:
 *         - $ref: '#/components/schemas/Character'
 *         - type: object
 *           required: [appearance]
 *           properties:
 *             appearance:
 *               type: string
 *               nullable: true
 *               description: Public description of the character's appearance
 *             backstory:
 *               type: string
 *               nullable: true
 *               description: Only returned when the character is the active character of the current user or the role of the active character of the user has VIEW or WRITE access in the CHARACTER scope
 *             secrets:
 *               type: string
 *               nullable: true
 *               description: Only returned when the character is the active character of the current user or the role of the active character of the user has VIEW or WRITE access in the CHARACTER scope
 *             notes:
 *               type: string
 *               nullable: true
 *               description: Only returned when the character is the active character of the current user
 */

/**
 * @openapi
 * /characters:
 *   get:
 *     tags: [Character]
 *     summary: List the current user's characters
 *     responses:
 *       200:
 *         description: List of characters
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Character'
 *   post:
 *     tags: [Character]
 *     summary: Create a new character for the current user
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [name, sex, raceId, image]
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 64
 *                 description: Letters, spaces and apostrophes only
 *               sex:
 *                 type: integer
 *                 enum: [1, 2]
 *               raceId:
 *                 type: integer
 *                 description: The id of a race listed by GET /races
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: The character portrait (jpeg, png, webp or gif, at most 5 MB)
 *               equipmentIds[]:
 *                 type: array
 *                 maxItems: 100
 *                 description: The initial equipment list; an id may be repeated to assign the same equipment multiple times
 *                 items:
 *                   type: integer
 *     responses:
 *       200:
 *         description: The created character
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Character'
 *       400:
 *         description: A field or the image is invalid
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrors'
 *       409:
 *         description: A character with this name already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorCode'
 *       422:
 *         description: The race or one of the referenced equipment ids does not exist, or the equipment list exceeds a slot's capacity
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorCode'
 * /characters/validate-name:
 *   post:
 *     tags: [Character]
 *     summary: Check whether a character name is valid and not taken yet
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 64
 *                 description: Letters, spaces and apostrophes only
 *     responses:
 *       204:
 *         description: The name is valid and available
 *       400:
 *         description: The name is invalid
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrors'
 *       409:
 *         description: A character with this name already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorCode'
 * /characters/{id}:
 *   get:
 *     tags: [Character]
 *     summary: Get the details of any character
 *     description: The private description fields (backstory, secrets) are only returned when the character is the active character of the current user or the role of the active character of the user has VIEW or WRITE access in the CHARACTER scope; the notes are only returned when the character is the active character of the current user
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: The character
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CharacterDetails'
 *       400:
 *         description: The id is not an integer
 *       404:
 *         description: The character does not exist
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorCode'
 *   patch:
 *     tags: [Character]
 *     summary: Update the active character of the current user, or any character with WRITE access in the CHARACTER scope
 *     description: Only the given fields are changed; currently only the description fields can be updated, other fields are ignored. The description fields are trimmed and must not be empty; null clears backstory, secrets or notes. The appearance cannot be cleared.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             properties:
 *               appearance:
 *                 type: string
 *                 minLength: 200
 *                 maxLength: 4000
 *               backstory:
 *                 type: string
 *                 nullable: true
 *                 minLength: 1
 *                 maxLength: 20000
 *               secrets:
 *                 type: string
 *                 nullable: true
 *                 minLength: 1
 *                 maxLength: 20000
 *               notes:
 *                 type: string
 *                 nullable: true
 *                 minLength: 1
 *                 maxLength: 20000
 *     responses:
 *       200:
 *         description: The updated character
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CharacterDetails'
 *       400:
 *         description: The id is not an integer, no updatable field is given, or a field is invalid
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrors'
 *       403:
 *         description: The character is not the active character of the user and either the role of the active character of the user has no WRITE access in the CHARACTER scope or the notes would be changed (CHARACTER_MODIFICATION_FORBIDDEN)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorCode'
 *       404:
 *         description: The character does not exist
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorCode'
 * /characters/{id}/equipment:
 *   get:
 *     tags: [Character]
 *     summary: List the equipment of any character
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Equipment of the character; an equipment assigned multiple times is listed multiple times
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Equipment'
 *       400:
 *         description: The id is not an integer
 *       404:
 *         description: The character does not exist
 *   put:
 *     tags: [Character]
 *     summary: Replace the whole equipment list of one of the current user's characters
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [equipmentIds]
 *             properties:
 *               equipmentIds:
 *                 type: array
 *                 maxItems: 100
 *                 description: The new equipment list; an id may be repeated to assign the same equipment multiple times, an empty list removes every equipment
 *                 items:
 *                   type: integer
 *     responses:
 *       200:
 *         description: The new equipment list of the character
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Equipment'
 *       400:
 *         description: The id is not an integer, or the equipment id list is invalid
 *       403:
 *         description: The character belongs to another user
 *       404:
 *         description: The character does not exist
 *       422:
 *         description: One of the referenced equipment ids does not exist, or the equipment list exceeds a slot's capacity
 */
export const characterRoutes = ({ characterController }: Pick<Cradle, 'characterController'>): RouterConfig[] => [
    {
        path: '/',
        method: HttpMethod.POST,
        middlewares: [
            createImageUploadMiddleware(),
            nameValidation,
            body('sex').isIn([Sex.MALE, Sex.FEMALE]).withMessage(ErrorMessages.CHARACTER_SEX_INVALID).toInt(),
            body('raceId').notEmpty().withMessage(ErrorMessages.CHARACTER_RACE_REQUIRED).bail()
                .isInt().withMessage(ErrorMessages.CHARACTER_RACE_ID_INVALID).toInt(),
            imageValidation,
            body('equipmentIds').optional().isArray({ max: 100 }).withMessage(ErrorMessages.CHARACTER_EQUIPMENT_IDS_INVALID),
            body('equipmentIds.*').isInt().withMessage(ErrorMessages.CHARACTER_EQUIPMENT_ID_INVALID).toInt()
        ],
        controller: characterController.createCharacter
    },
    {
        path: '/validate-name',
        method: HttpMethod.POST,
        middlewares: [nameValidation],
        controller: characterController.validateCharacterName
    },
    {
        path: '/',
        method: HttpMethod.GET,
        controller: characterController.listCharacters
    },
    {
        path: '/:id',
        method: HttpMethod.GET,
        middlewares: [idValidation],
        controller: characterController.getCharacter
    },
    {
        path: '/:id',
        method: HttpMethod.PATCH,
        middlewares: [idValidation, ...updateValidation],
        controller: characterController.updateCharacter
    },
    {
        path: '/:id/equipment',
        method: HttpMethod.GET,
        middlewares: [idValidation],
        controller: characterController.listCharacterEquipment
    },
    {
        path: '/:id/equipment',
        method: HttpMethod.PUT,
        middlewares: [
            idValidation,
            body('equipmentIds').isArray({ max: 100 }).withMessage(ErrorMessages.CHARACTER_EQUIPMENT_IDS_INVALID),
            body('equipmentIds.*').isInt().withMessage(ErrorMessages.CHARACTER_EQUIPMENT_ID_INVALID).toInt()
        ],
        controller: characterController.setCharacterEquipment
    },
];
