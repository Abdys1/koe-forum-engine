import { usePathname, useRouter, useSelectedLayoutSegment } from "next/navigation";
import { useCallback } from "react";

import { MapPresentation, toMapCloseAction, toPresentationBehindHeader } from "@/features/map/model/mapNavigation";

const MAP_PATH = "/map";
const HOME_PATH = "/";

export interface MapNavigation {
    isMapOpen: boolean,
    closeMap: () => void
}

export function useMapNavigation(presentation: MapPresentation): MapNavigation {
    const router = useRouter();
    const isMapOpen = usePathname() === MAP_PATH;
    const closeMap = useCallback(() => {
        if (toMapCloseAction(presentation) === "back") {
            router.back();
        } else {
            window.location.assign(HOME_PATH);
        }
    }, [presentation, router]);
    return { isMapOpen, closeMap };
}

export function useHeaderMapState(): MapNavigation {
    return useMapNavigation(toPresentationBehindHeader(useSelectedLayoutSegment()));
}
