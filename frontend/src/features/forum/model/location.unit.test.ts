import { describe, expect, it } from "vitest";

import { findLocation, locationHref, parseLocationId } from "@/features/forum/model/location";

describe("location", () => {
    it("finds a location by id", () => {
        expect(findLocation(4)?.name).toBe("Fogadó a Fehér Sirályhoz");
        expect(findLocation(999)).toBeUndefined();
    });

    it("does not find a location group as a location", () => {
        expect(findLocation(2)).toBeUndefined();
    });

    it("builds the href of a location", () => {
        expect(locationHref(4)).toBe("/roleplay-area/locations/4");
    });
});

describe("parseLocationId", () => {
    it("parses a positive integer route parameter", () => {
        expect(parseLocationId("4")).toBe(4);
    });

    it.each(["", "0", "04", "-1", "1.5", "abc", "fogado-a-feher-siralyhoz"])("rejects %j", param => {
        expect(parseLocationId(param)).toBeNull();
    });
});
