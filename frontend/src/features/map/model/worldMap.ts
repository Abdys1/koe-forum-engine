import { locationHref, MapImage, Place } from "@/features/forum/model/location";

export type MapPin = { id: number, name: string, x: number, y: number } & (
    | { kind: "group" }
    | { kind: "location", href: string }
);

export interface MapView {
    image: MapImage,
    pins: MapPin[]
}

export interface GroupMapView extends MapView {
    groupId: number
}

export interface MapPlace {
    id: number,
    name: string,
    href: string
}

export type MapPlaceGroup = { id: number, name: string } & (
    | { places: MapPlace[], href?: never }
    | { href: string, places?: never }
);

export interface WorldMapData {
    world: MapView,
    groups: GroupMapView[],
    placeGroups: MapPlaceGroup[]
}

export function toWorldMap(worldImage: MapImage, places: Place[]): WorldMapData {
    const worldPlaces = places.filter(place => place.parentId === null);
    const childrenOf = (groupId: number) => places.filter(place => place.kind === "location" && place.parentId === groupId);

    return {
        world: { image: worldImage, pins: worldPlaces.map(toPin) },
        groups: worldPlaces.flatMap(place => place.kind === "group"
            ? [{ groupId: place.id, image: place.map, pins: childrenOf(place.id).map(toPin) }]
            : []),
        placeGroups: worldPlaces.map(place => place.kind === "group"
            ? { id: place.id, name: place.name, places: childrenOf(place.id).map(toPlace) }
            : toPlace(place)),
    };
}

export function selectMapView(map: WorldMapData, groupId: number | null): MapView {
    return map.groups.find(group => group.groupId === groupId) ?? map.world;
}

function toPin(place: Place): MapPin {
    const base = { id: place.id, name: place.name, x: place.position.x, y: place.position.y };
    return place.kind === "group" ? { ...base, kind: "group" } : { ...base, kind: "location", href: locationHref(place.id) };
}

function toPlace(place: Place): MapPlace {
    return { id: place.id, name: place.name, href: locationHref(place.id) };
}
