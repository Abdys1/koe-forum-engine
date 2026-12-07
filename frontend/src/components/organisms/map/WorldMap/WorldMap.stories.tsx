import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { worldMapData } from "@/features/map/model/__fixtures__/worldMap";

import WorldMap from "./WorldMap";

const meta = {
    component: WorldMap,
    parameters: { layout: "fullscreen" },
    decorators: [Story => <div style={{ height: "100vh" }}><Story/></div>],
    args: { map: worldMapData, onClose: fn() },
} satisfies Meta<typeof WorldMap>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutClose: Story = { args: { onClose: undefined } };
