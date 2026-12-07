import MapTemplate from "@/components/templates/MapTemplate/MapTemplate";
import { getWorldMap } from "@/features/map/queries/getWorldMap";

export default async function MapOverlayPage() {
    const map = await getWorldMap();

    return <MapTemplate map={map} presentation="overlay"/>;
}
