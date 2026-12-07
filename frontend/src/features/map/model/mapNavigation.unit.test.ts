import { describe, expect, it } from "vitest";

import { toMapCloseAction, toPresentationBehindHeader } from "./mapNavigation";

describe("toMapCloseAction", () => {
    it("goes back to the underlying page when the map is an overlay", () => {
        expect(toMapCloseAction("overlay")).toBe("back");
    });

    it("goes to the home page when the map was opened directly", () => {
        expect(toMapCloseAction("page")).toBe("home");
    });
});

describe("toPresentationBehindHeader", () => {
    it("treats the map page as the directly opened map", () => {
        expect(toPresentationBehindHeader("map")).toBe("page");
    });

    it.each([null, "roleplay-area", "character"])("treats the map over %j as an overlay", segment => {
        expect(toPresentationBehindHeader(segment)).toBe("overlay");
    });
});
