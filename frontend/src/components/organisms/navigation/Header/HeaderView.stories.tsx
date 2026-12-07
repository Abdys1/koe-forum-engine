import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import HeaderView from "./HeaderView";

const meta = {
    component: HeaderView,
    parameters: { layout: "fullscreen" },
    args: { showMapLink: true, isMapOpen: false, onCloseMap: fn() },
} satisfies Meta<typeof HeaderView>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Guest: Story = {
    args: { showMapLink: false },
};

export const MapOpen: Story = {
    args: { isMapOpen: true },
};
