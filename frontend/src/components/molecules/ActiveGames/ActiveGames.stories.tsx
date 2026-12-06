import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import ActiveGames from "./ActiveGames";

const meta = {
    component: ActiveGames,
    args: {
        games: [
            {
                title: "Egy pohár rum",
                locationName: "Fogadó a Fehér Sirályhoz",
                locationHref: "/roleplay-area/locations/fogado-a-feher-siralyhoz",
                postCount: 14,
                lastPostAt: "2026-11-01T18:30:00.000Z",
            },
            { title: "Elveszett rakomány", locationName: "ismeretlen-helyszin", postCount: 3, lastPostAt: "2026-10-12T09:15:00.000Z" },
        ],
    },
    decorators: [Story => <div style={{ width: "20rem" }}><Story /></div>],
} satisfies Meta<typeof ActiveGames>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = { args: { games: [] } };
