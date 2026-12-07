import { describe, expect, it } from "vitest";

import { isCurrentPage, isSamePage } from "./menuItems";

describe("isCurrentPage", () => {
    it("matches the item's page and its subpages", () => {
        const item = { label: "Játéktér", icon: "map", href: "/roleplay-area" };

        expect(isCurrentPage(item, "/roleplay-area")).toBe(true);
        expect(isCurrentPage(item, "/roleplay-area/locations/4")).toBe(true);
        expect(isCurrentPage(item, "/character/1")).toBe(false);
    });

    it("never matches a placeholder item", () => {
        expect(isCurrentPage({ label: "Chat", icon: "chat", href: "#" }, "/")).toBe(false);
    });
});

describe("isSamePage", () => {
    const item = { label: "Térkép", icon: "map", href: "/map" };

    it("matches only the item's own page", () => {
        expect(isSamePage(item, "/map")).toBe(true);
        expect(isSamePage(item, "/map/details")).toBe(false);
        expect(isSamePage(item, "/")).toBe(false);
    });
});
