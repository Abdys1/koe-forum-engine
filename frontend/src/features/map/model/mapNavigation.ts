const MAP_PAGE_SEGMENT = "map";

export type MapPresentation = "page" | "overlay";

export type MapCloseAction = "back" | "home";

export function toMapCloseAction(presentation: MapPresentation): MapCloseAction {
    return presentation === "overlay" ? "back" : "home";
}

export function toPresentationBehindHeader(childrenSegment: string | null): MapPresentation {
    return childrenSegment === MAP_PAGE_SEGMENT ? "page" : "overlay";
}
