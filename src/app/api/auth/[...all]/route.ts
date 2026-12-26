import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

// Better Auth lives exclusively in this Next.js app. It owns /api/auth/*,
// including email/password, Google OAuth, sessions, JWT issuance and JWKS.
const handler = toNextJsHandler(getAuth());

export const GET = handler.GET;
export const POST = handler.POST;
export const runtime = "nodejs";
