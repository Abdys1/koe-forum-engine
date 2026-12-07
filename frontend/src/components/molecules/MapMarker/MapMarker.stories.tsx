import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import MapMarker from "./MapMarker";

const meta: Meta<typeof MapMarker> = {
    component: MapMarker,
    decorators: [Story => (
        <div style={{ position: "relative", width: "16rem", height: "6rem" }}>
            <div style={{ position: "absolute", left: "50%", top: "30%" }}><Story/></div>
        </div>
    )],
    args: { label: "Nor Lothan" },
};

export default meta;

type Story = StoryObj<typeof MapMarker>;

export const Large: Story = { args: { onClick: fn() } };

export const SmallLink: Story = {
    args: {
        label: "Fogadó a Fehér Sirályhoz",
        size: "small",
        href: "/roleplay-area/locations/4",
    },
};
