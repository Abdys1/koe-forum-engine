"use client"

import { useEffect, useRef } from "react";

import WorldMap from "@/components/organisms/map/WorldMap/WorldMap";
import { useMapNavigation } from "@/features/map/hooks/useMapNavigation";
import type { MapPresentation } from "@/features/map/model/mapNavigation";
import type { WorldMapData } from "@/features/map/model/worldMap";

import * as styles from "./MapViewer.css";

type MapViewerProps = {
    map: WorldMapData,
    presentation: MapPresentation
}

export default function MapViewer({ map, presentation }: MapViewerProps) {
    const { isMapOpen: isOpen, closeMap: close } = useMapNavigation(presentation);
    const overlayRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) {
            return;
        }
        overlayRef.current?.focus();
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                close();
            }
        };
        document.addEventListener("keydown", closeOnEscape);
        return () => document.removeEventListener("keydown", closeOnEscape);
    }, [close, isOpen]);

    if (!isOpen) {
        return null;
    }

    if (presentation === "page") {
        return <WorldMap map={map} onClose={close}/>;
    }

    return (
        <div ref={overlayRef} className={styles.overlay} role="dialog" aria-label="Térkép" tabIndex={-1}>
            <WorldMap map={map} onClose={close}/>
        </div>
    );
}
