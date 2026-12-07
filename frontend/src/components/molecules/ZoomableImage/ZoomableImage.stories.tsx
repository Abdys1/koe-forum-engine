import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import ZoomableImage from "./ZoomableImage";

const meta = {
    component: ZoomableImage,
    parameters: { layout: "fullscreen" },
    decorators: [Story => <div style={{ height: "100vh" }}><Story/></div>],
    args: {
        image: { url: "/images/icewinddale-map.jpg", alt: "Térkép", width: 1500, height: 1060 },
        overlays: [
            { id: "center", x: 0.5, y: 0.5, content: <span style={{ color: "white" }}>Középpont</span> },
        ],
    },
} satisfies Meta<typeof ZoomableImage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutOverlays: Story = { args: { overlays: [] } };
