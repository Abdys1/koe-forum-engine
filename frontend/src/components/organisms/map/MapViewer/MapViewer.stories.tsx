import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { worldMapData } from "@/features/map/model/__fixtures__/worldMap";

import MapViewer from "./MapViewer";

const meta = {
    component: MapViewer,
    parameters: {
        layout: "fullscreen",
        nextjs: { navigation: { pathname: "/map" } },
    },
    args: { map: worldMapData, presentation: "overlay" },
} satisfies Meta<typeof MapViewer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Page: Story = {
    args: { presentation: "page" },
    decorators: [Story => <div style={{ height: "100vh" }}><Story/></div>],
};
