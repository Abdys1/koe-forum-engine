import { findLocation, locationHref } from "@/features/forum/model/location";
import type { CharacterActivity, CharacterGame } from "@/lib/api/posts/types";

export interface ActiveGameSummary {
    title: string,
    locationName: string,
    locationHref?: string,
    postCount: number,
    lastPostAt: string
}

export interface LastSeen {
    locationName: string,
    locationHref: string,
    at: string
}

export function toActiveGameSummaries(games: CharacterGame[]): ActiveGameSummary[] {
    return games.map(game => {
        const location = findLocation(game.locationId);
        return {
            title: game.title,
            locationName: location?.name ?? String(game.locationId),
            locationHref: location && locationHref(game.locationId),
            postCount: game.postCount,
            lastPostAt: game.lastPostAt
        };
    });
}

export function toLastSeen(activity: CharacterActivity): LastSeen | undefined {
    const lastPost = activity.lastPost;
    const location = lastPost && findLocation(lastPost.locationId);
    if (!lastPost || !location) {
        return undefined;
    }
    return { locationName: location.name, locationHref: locationHref(lastPost.locationId), at: lastPost.createdAt };
}
