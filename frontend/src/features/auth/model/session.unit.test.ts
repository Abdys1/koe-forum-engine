import type { Session } from "next-auth";
import { describe, expect, it } from "vitest";

import { isAuthenticatedSession } from "./session";

const session: Session = {
    user: { username: "tester", accessToken: "token", activeCharacterId: null },
    expires: "2099-01-01T00:00:00.000Z",
};

describe("isAuthenticatedSession", () => {
    it("accepts an authenticated session", () => {
        expect(isAuthenticatedSession("authenticated", session)).toBe(true);
    });

    it("rejects a session whose token refresh failed", () => {
        expect(isAuthenticatedSession("authenticated", { ...session, error: "RefreshAccessTokenError" })).toBe(false);
    });

    it("rejects loading and unauthenticated states", () => {
        expect(isAuthenticatedSession("loading", null)).toBe(false);
        expect(isAuthenticatedSession("unauthenticated", null)).toBe(false);
    });
});
