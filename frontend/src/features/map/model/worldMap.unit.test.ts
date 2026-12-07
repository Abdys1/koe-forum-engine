import { describe, expect, it } from "vitest";

import type { Place } from "@/features/forum/model/location";

import { selectMapView, toWorldMap } from "./worldMap";

const worldImage = { url: "/images/world.jpg", alt: "Világtérkép", width: 100, height: 50 };
const groupImage = { url: "/images/group.jpg", alt: "Nor Lothan", width: 80, height: 40 };
const location = { description: "Leírás", imageUrl: "/images/location.jpg" };

const places: Place[] = [
    { id: 1, kind: "group", name: "Nor Lothan", parentId: null, position: { x: 0.2, y: 0.3 }, map: groupImage },
    { id: 2, kind: "location", name: "Fogadó", parentId: 1, position: { x: 0.4, y: 0.6 }, ...location },
    { id: 3, kind: "location", name: "Erdőség", parentId: null, position: { x: 0.7, y: 0.8 }, ...location },
    { id: 4, kind: "group", name: "Beágyazott csoport", parentId: 1, position: { x: 0.5, y: 0.5 }, map: groupImage },
    { id: 5, kind: "location", name: "Árva helyszín", parentId: 99, position: { x: 0.1, y: 0.1 }, ...location },
    { id: 6, kind: "location", name: "Helyszín alatti helyszín", parentId: 3, position: { x: 0.1, y: 0.1 }, ...location },
];

describe("toWorldMap", () => {
    const worldMap = toWorldMap(worldImage, places);

    it("puts the groups and the locations without a parent on the world map", () => {
        expect(worldMap.world).toEqual({
            image: worldImage,
            pins: [
                { id: 1, name: "Nor Lothan", x: 0.2, y: 0.3, kind: "group" },
                { id: 3, name: "Erdőség", x: 0.7, y: 0.8, kind: "location", href: "/roleplay-area/locations/3" },
            ],
        });
    });

    it("gives every group a map with its own locations linking to their pages", () => {
        expect(worldMap.groups).toEqual([{
            groupId: 1,
            image: groupImage,
            pins: [{ id: 2, name: "Fogadó", x: 0.4, y: 0.6, kind: "location", href: "/roleplay-area/locations/2" }],
        }]);
    });

    it("lists the groups with their locations and the world map locations as direct links", () => {
        expect(worldMap.placeGroups).toEqual([
            { id: 1, name: "Nor Lothan", places: [{ id: 2, name: "Fogadó", href: "/roleplay-area/locations/2" }] },
            { id: 3, name: "Erdőség", href: "/roleplay-area/locations/3" },
        ]);
    });
});

describe("selectMapView", () => {
    const worldMap = toWorldMap(worldImage, places);

    it("selects the map of the group", () => {
        expect(selectMapView(worldMap, 1).image).toBe(groupImage);
    });

    it("falls back to the world map without a group or for an unknown group", () => {
        expect(selectMapView(worldMap, null)).toBe(worldMap.world);
        expect(selectMapView(worldMap, 3)).toBe(worldMap.world);
    });
});
