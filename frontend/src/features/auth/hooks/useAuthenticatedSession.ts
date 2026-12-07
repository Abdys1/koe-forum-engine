import type { Session } from "next-auth";
import { useSession } from "next-auth/react";

import { isAuthenticatedSession } from "@/features/auth/model/session";

export function useAuthenticatedSession(): Session | null {
    const { data: session, status } = useSession();
    return isAuthenticatedSession(status, session) ? session : null;
}
