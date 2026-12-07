"use client"

import { useAuthenticatedSession } from "@/features/auth/hooks/useAuthenticatedSession";
import { useHeaderMapState } from "@/features/map/hooks/useMapNavigation";

import HeaderView from "./HeaderView";

export default function Header() {
  const session = useAuthenticatedSession();
  const { isMapOpen, closeMap } = useHeaderMapState();
  return <HeaderView showMapLink={session !== null} isMapOpen={isMapOpen} onCloseMap={closeMap}/>;
}
