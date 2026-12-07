import { dummyCharacter } from "@/dummydata/posts";
import { findLocation, Location, parseLocationId } from "@/features/forum/model/location";
import { parsePageRequest, SearchParams } from "@/features/forum/model/pagination";
import { postsClient } from "@/lib/api/posts";
import { LocationPost, Page, PostCharacter } from "@/lib/api/posts/types";

export interface LocationPageData {
    location: Location,
    postsPage: Page<LocationPost>,
    author: PostCharacter
}

export async function getLocationPage(locationParam: string, searchParams: SearchParams): Promise<LocationPageData | null> {
    const locationId = parseLocationId(locationParam);
    const location = locationId === null ? undefined : findLocation(locationId);
    if (!location) {
        return null;
    }
    const postsPage = await postsClient.getLocationPosts(location.id, parsePageRequest(searchParams));
    return { location, postsPage, author: dummyCharacter };
}
