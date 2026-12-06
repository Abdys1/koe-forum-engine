import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import EditablePortrait from "./EditablePortrait";

const meta = {
    component: EditablePortrait,
    args: {
        imageAlt: "Ryldan Dolzack",
        imageUrl: "/images/ryldan2.png",
        canEdit: false,
        onChangeImage: fn(),
    },
} satisfies Meta<typeof EditablePortrait>;

export default meta;

type Story = StoryObj<typeof meta>;

export const ReadOnly: Story = {};

export const Editable: Story = { args: { canEdit: true } };
