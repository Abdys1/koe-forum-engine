import { describe, expect, it } from "vitest";

import { clampView, fitView, isFitted, panBy, toBounds, zoomAt } from "./panZoom";

const bounds = toBounds({ width: 400, height: 400 }, { width: 200, height: 100 }, 4);

describe("toBounds", () => {
    it("fits the whole content into the viewport at minimum zoom", () => {
        expect(bounds.minScale).toBe(2);
        expect(bounds.maxScale).toBe(8);
    });
});

describe("fitView", () => {
    it("centers the fitted content", () => {
        expect(fitView(bounds)).toEqual({ scale: 2, x: 0, y: 100 });
    });
});

describe("zoomAt", () => {
    it("keeps the point under the cursor in place", () => {
        const view = zoomAt(fitView(bounds), 2, { x: 100, y: 200 }, bounds);

        expect(view.scale).toBe(4);
        expect(view.x).toBe(-100);
        expect(view.y).toBe(0);
    });

    it("stays within the zoom limits", () => {
        expect(zoomAt(fitView(bounds), 100, { x: 0, y: 0 }, bounds).scale).toBe(8);
        expect(zoomAt(fitView(bounds), 0.1, { x: 0, y: 0 }, bounds).scale).toBe(2);
    });
});

describe("panBy", () => {
    it("moves zoomed content", () => {
        const view = { scale: 6, x: -100, y: -50 };

        expect(panBy(view, { x: 30, y: -20 }, bounds)).toEqual({ scale: 6, x: -70, y: -70 });
    });

    it("never drags the content out of the viewport", () => {
        const view = { scale: 6, x: -100, y: -50 };

        expect(panBy(view, { x: 500, y: -500 }, bounds)).toEqual({ scale: 6, x: 0, y: -200 });
        expect(panBy(view, { x: -1000, y: 0 }, bounds).x).toBe(-800);
    });
});

describe("clampView", () => {
    it("centers an axis where the content is smaller than the viewport", () => {
        expect(clampView({ scale: 2, x: 50, y: -30 }, bounds)).toEqual({ scale: 2, x: 0, y: 100 });
    });
});

describe("isFitted", () => {
    it("is true only at minimum zoom", () => {
        expect(isFitted(fitView(bounds), bounds)).toBe(true);
        expect(isFitted({ scale: 3, x: 0, y: 0 }, bounds)).toBe(false);
    });
});
