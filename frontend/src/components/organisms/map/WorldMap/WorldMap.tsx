"use client"

import { useState } from "react";

import Button from "@/components/atoms/Button/Button";
import IconButton from "@/components/atoms/IconButton/IconButton";
import MapMarker from "@/components/molecules/MapMarker/MapMarker";
import PlaceList from "@/components/molecules/PlaceList/PlaceList";
import ZoomableImage from "@/components/molecules/ZoomableImage/ZoomableImage";
import { MapPin, selectMapView, WorldMapData } from "@/features/map/model/worldMap";

import * as styles from "./WorldMap.css";

type WorldMapProps = {
    map: WorldMapData,
    onClose?: () => void
}

export default function WorldMap({ map, onClose }: WorldMapProps) {
    const [activeGroupId, setActiveGroupId] = useState<number | null>(null);
    const view = selectMapView(map, activeGroupId);
    const isWorld = view === map.world;
    const showWorld = () => setActiveGroupId(null);

    const toOverlay = (pin: MapPin) => ({
        id: String(pin.id),
        x: pin.x,
        y: pin.y,
        content: pin.kind === "group"
            ? <MapMarker label={pin.name} onClick={() => setActiveGroupId(pin.id)}/>
            : <MapMarker label={pin.name} size={isWorld ? "large" : "small"} href={pin.href}/>,
    });

    return (
        <div className={styles.worldMap}>
            <div className={styles.mapArea}>
                <ZoomableImage key={activeGroupId ?? "world"} image={view.image}
                    overlays={view.pins.map(toOverlay)}/>
                {onClose && (
                    <IconButton icon="close" label="Térkép bezárása" onClick={onClose} className={styles.closeBtn}/>
                )}
            </div>
            <aside className={styles.panel}>
                <PlaceList title="Helyszínek" groups={map.placeGroups} activeGroupId={activeGroupId ?? undefined}
                    onSelectGroup={setActiveGroupId}
                    toolbar={!isWorld && (
                        <Button title="Világtérkép" variant="outline" size="medium" onClick={showWorld}
                            className={styles.worldMapBtn}/>
                    )}/>
            </aside>
        </div>
    );
}
