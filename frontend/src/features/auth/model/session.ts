import type { Session } from "next-auth";

export type SessionStatus = "authenticated" | "loading" | "unauthenticated";

export function isAuthenticatedSession(status: SessionStatus, session: Session | null): session is Session {
    return status === "authenticated" && session !== null && !session.error;
}
