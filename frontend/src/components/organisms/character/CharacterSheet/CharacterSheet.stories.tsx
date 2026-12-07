import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { mocked, userEvent, within } from "storybook/test";

import { updateCharacterDescription } from "@/features/character/actions/updateCharacterDescription";
import { gearOverviewFor } from "@/features/equipment/model/__fixtures__/gearOverview";

import CharacterSheet from "./CharacterSheet";

const meta = {
    component: CharacterSheet,
    args: {
        character: {
            id: "1",
            name: "Ryldan Dolzack",
            imageUrl: "/images/ryldan2.png",
            raceName: "Sötételf",
            sex: "ferfi",
            includesPrivateDescription: false,
            includesNotes: false,
            appearance: "Magas, szikár alak, sötét köpenyben.\n\nA bal arcán régi heg húzódik.",
            quote: { text: "Sosem hátrál meg, ha egy barátja bajban van.", locationId: "fogado-a-feher-siralyhoz", postNumber: 12 },
        },
        activity: {
            postCount: 1234,
            lastPost: { locationId: "fogado-a-feher-siralyhoz", createdAt: "2026-11-01T18:30:00.000Z" },
            activeGames: [
                { title: "Egy pohár rum", locationId: "fogado-a-feher-siralyhoz", postCount: 14, lastPostAt: "2026-11-01T18:30:00.000Z" },
            ],
        },
        gearOverview: gearOverviewFor([100, 103]),
        canEdit: false,
        canViewPrivate: false,
        canViewNotes: false,
    },
    beforeEach: ({ args: { character } }) => {
        const { appearance, backstory, secrets, notes } = character;
        mocked(updateCharacterDescription).mockImplementation(async (_characterId, field, value) =>
            ({ success: true, description: { appearance, backstory, secrets, notes, [field]: value.trim() || undefined } }));
    },
    parameters: { layout: "fullscreen" },
} satisfies Meta<typeof CharacterSheet>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Visitor: Story = {};

export const Owner: Story = {
    args: {
        character: { ...meta.args.character, includesPrivateDescription: true, includesNotes: true, backstory: "Egy régi adósság elől menekül." },
        canEdit: true,
        canViewPrivate: true,
        canViewNotes: true,
    },
};

export const PrivateViewer: Story = {
    args: {
        character: { ...meta.args.character, includesPrivateDescription: true, backstory: "Egy régi adósság elől menekül." },
        canEdit: false,
        canViewPrivate: true,
        canViewNotes: false,
    },
};

export const SaveFailed: Story = {
    args: Owner.args,
    beforeEach: () => {
        mocked(updateCharacterDescription).mockResolvedValue({ success: false, errorCodes: ["CHARACTER_NOTES_TOO_LONG"] });
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.click(canvas.getByRole("button", { name: "Saját jegyzetek szerkesztése" }));
        await userEvent.type(canvas.getByRole("textbox", { name: "Saját jegyzetek" }), "Túl hosszú jegyzet");
        await userEvent.click(canvas.getByRole("button", { name: "Mentés" }));
    },
};
