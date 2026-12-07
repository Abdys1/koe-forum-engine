import NextAuth from "next-auth";
import { JWT } from "next-auth/jwt";

import type { UserPermission } from "@/lib/api/auth/types";

declare module "next-auth/jwt" {
    interface JWT {
        username: string
        accessToken: string
        refreshToken: string
        expiresAt: number,
        activeCharacterId: number | null,
        permissions: UserPermission[],
        error?: 'RefreshAccessTokenError'
    }
}

declare module "next-auth" {
    interface Session {
        user: {
            username: string
            accessToken: string
            activeCharacterId: number | null,
            permissions: UserPermission[]
        },
        error?: 'RefreshAccessTokenError'
    }

    interface User {
        username: string
        accessToken: string
        refreshToken: string
        activeCharacterId: number | null
        permissions: UserPermission[]
    }
}