import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import LocationHeader from "./LocationHeader";

const meta = {
    component: LocationHeader,
    args: {
        location: {
            id: 4,
            kind: "location",
            name: "Fogadó a Fehér Sirályhoz",
            description: "A dokkok közelében álló, mindig nyüzsgő épület. Matrózok, kereskedők és kalandorok kedvelt találkozóhelye.",
            imageUrl: "/images/inn.jpg",
            parentId: 2,
            position: { x: 0.5, y: 0.52 },
        },
    },
    parameters: { layout: "fullscreen" },
} satisfies Meta<typeof LocationHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
