import { describe, expect, it } from "vitest";

import { toActiveGameSummaries, toLastSeen } from "@/features/character/model/characterActivity";

const knownLocationId = "fogado-a-feher-siralyhoz";

describe("toActiveGameSummaries", () => {
    it("links a game to its known location", () => {
        const games = [{ title: "Egy pohár rum", locationId: knownLocationId, postCount: 14, lastPostAt: "2026-11-01T18:30:00.000Z" }];

        expect(toActiveGameSummaries(games)).toEqual([{
            title: "Egy pohár rum",
            locationName: "Fogadó a Fehér Sirályhoz",
            locationHref: `/roleplay-area/locations/${knownLocationId}`,
            postCount: 14,
            lastPostAt: "2026-11-01T18:30:00.000Z"
        }]);
    });

    it("shows the location id without a link for an unknown location", () => {
        const games = [{ title: "Rakomány", locationId: "ismeretlen", postCount: 1, lastPostAt: "2026-10-12T09:15:00.000Z" }];

        expect(toActiveGameSummaries(games)[0]).toMatchObject({ locationName: "ismeretlen", locationHref: undefined });
    });
});

describe("toLastSeen", () => {
    it("returns the location and time of the last post", () => {
        const activity = { postCount: 3, activeGames: [], lastPost: { locationId: knownLocationId, createdAt: "2026-11-01T18:30:00.000Z" } };

        expect(toLastSeen(activity)).toEqual({
            locationName: "Fogadó a Fehér Sirályhoz",
            locationHref: `/roleplay-area/locations/${knownLocationId}`,
            at: "2026-11-01T18:30:00.000Z"
        });
    });

    it("is empty without a last post", () => {
        expect(toLastSeen({ postCount: 0, activeGames: [] })).toBeUndefined();
    });

    it("is empty when the last post is in an unknown location", () => {
        const activity = { postCount: 1, activeGames: [], lastPost: { locationId: "ismeretlen", createdAt: "2026-11-01T18:30:00.000Z" } };

        expect(toLastSeen(activity)).toBeUndefined();
    });
});
