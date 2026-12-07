import { worldMapImage } from "@/dummydata/places";
import { places } from "@/features/forum/model/location";
import { toWorldMap, WorldMapData } from "@/features/map/model/worldMap";

export async function getWorldMap(): Promise<WorldMapData> {
    return toWorldMap(worldMapImage, places);
}
