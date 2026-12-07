import { places as placesData } from "@/dummydata/places";

export interface MapImage {
    url: string,
    alt: string,
    width: number,
    height: number
}

export type Place = {
    id: number,
    name: string,
    parentId: number | null,
    position: { x: number, y: number }
} & (
    | { kind: "group", map: MapImage }
    | { kind: "location", description: string, imageUrl: string }
);

export type LocationGroup = Extract<Place, { kind: "group" }>;

export type Location = Extract<Place, { kind: "location" }>;

export const places: Place[] = placesData;

export const locations: Location[] = places.filter((place): place is Location => place.kind === "location");

export function findLocation(locationId: number): Location | undefined {
    return locations.find(location => location.id === locationId);
}

export function locationHref(locationId: number): string {
    return `/roleplay-area/locations/${locationId}`;
}

export function parseLocationId(param: string): number | null {
    return /^[1-9]\d*$/.test(param) ? Number(param) : null;
}
