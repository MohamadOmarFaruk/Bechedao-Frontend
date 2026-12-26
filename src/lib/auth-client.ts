import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

/**
 * Same-origin Better Auth client (the auth server runs in this Next.js app).
 * The jwtClient plugin exposes /token, which mints the short-lived JWT that
 * the Express API verifies through JWKS.
 */
export const authClient = createAuthClient({
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: "admin" | "user" | "seller" | string;
  sellerStatus?: "pending" | "approved" | "rejected" | null;
  businessName?: string;
  isBanned?: boolean;
};
