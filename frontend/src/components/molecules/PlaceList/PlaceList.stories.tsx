import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import Button from "@/components/atoms/Button/Button";

import PlaceList from "./PlaceList";

const meta = {
    component: PlaceList,
    args: {
        title: "Helyszínek",
        onSelectGroup: fn(),
        groups: [
            {
                id: 1,
                name: "Szélfok",
                places: [{ id: 3, name: "Városkapu", href: "/roleplay-area/locations/3" }],
            },
            {
                id: 2,
                name: "Nor Lothan",
                places: [{ id: 4, name: "Fogadó a Fehér Sirályhoz", href: "/roleplay-area/locations/4" }],
            },
            { id: 5, name: "Tendonian erdőség", href: "/roleplay-area/locations/5" },
        ],
    },
} satisfies Meta<typeof PlaceList>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ActiveGroup: Story = {
    args: {
        activeGroupId: 2,
        toolbar: <Button title="Világtérkép" variant="outline" size="medium"/>,
    },
};
