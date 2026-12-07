import MapViewer from "@/components/organisms/map/MapViewer/MapViewer";
import type { MapPresentation } from "@/features/map/model/mapNavigation";
import type { WorldMapData } from "@/features/map/model/worldMap";

import * as styles from "./MapTemplate.css";

type MapTemplateProps = {
    map: WorldMapData,
    presentation: MapPresentation
}

export default function MapTemplate({ map, presentation }: MapTemplateProps) {
    if (presentation === "overlay") {
        return <MapViewer map={map} presentation="overlay"/>;
    }

    return (
        <main className={styles.page}>
            <MapViewer map={map} presentation="page"/>
        </main>
    );
}
