import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import CharacterActivityPanel from "./CharacterActivityPanel";

const meta = {
    component: CharacterActivityPanel,
    args: {
        postCount: 1234,
        lastSeen: {
            locationName: "Fogadó a Fehér Sirályhoz",
            locationHref: "/roleplay-area/locations/fogado-a-feher-siralyhoz",
            at: "2026-11-01T18:30:00.000Z",
        },
    },
} satisfies Meta<typeof CharacterActivityPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NeverSeen: Story = { args: { postCount: 0, lastSeen: undefined } };
