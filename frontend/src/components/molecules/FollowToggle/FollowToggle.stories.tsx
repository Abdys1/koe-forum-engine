import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { userEvent, within } from "storybook/test";

import FollowToggle from "./FollowToggle";

const meta = {
    component: FollowToggle,
} satisfies Meta<typeof FollowToggle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Following: Story = {
    play: async ({ canvasElement }) => {
        await userEvent.click(within(canvasElement).getByRole("button"));
    },
};
