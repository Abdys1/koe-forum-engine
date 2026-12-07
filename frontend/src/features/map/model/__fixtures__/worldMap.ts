import { worldMapImage } from "@/dummydata/places";
import { places } from "@/features/forum/model/location";
import { toWorldMap, WorldMapData } from "@/features/map/model/worldMap";

export const worldMapData: WorldMapData = toWorldMap(worldMapImage, places);
