import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { ObjectId } from "mongodb";
import { getMongoDb, getMongoDbSync } from "./mongo";

const SIGNUP_ROLES = ["user", "seller"] as const;

type SignupRole = (typeof SIGNUP_ROLES)[number];

function normaliseOrigin(origin?: string | null) {
  return origin?.trim().replace(/\/+$/, "") || "";
}

function createAuth() {
  const db = getMongoDbSync();
  const baseURL =
    normaliseOrigin(process.env.BETTER_AUTH_URL) ||
    normaliseOrigin(process.env.NEXT_PUBLIC_APP_URL) ||
    "http://localhost:3000";

  const trustedOrigins = Array.from(
    new Set(
      [
        baseURL,
        normaliseOrigin(process.env.NEXT_PUBLIC_APP_URL),
        ...(process.env.FRONTEND_URL || "").split(",").map(normaliseOrigin),
        "http://localhost:3000",
      ].filter(Boolean),
    ),
  );

  const socialProviders: Record<
    "google",
    { clientId: string; clientSecret: string }
  > = {} as Record<"google", { clientId: string; clientSecret: string }>;
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    socialProviders.google = {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    };
  }

  return betterAuth({
    appName: "Bechedaw",
    baseURL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: mongodbAdapter(db),
    trustedOrigins,
    // When the app is served over HTTPS the Better Auth cookies must stay
    // secure; local development runs on plain http.
    advanced: baseURL.startsWith("https://")
      ? {
          defaultCookieAttributes: {
            sameSite: "none",
            secure: true,
            httpOnly: true,
            path: "/",
          },
        }
      : undefined,
    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
      minPasswordLength: 6,
    },
    socialProviders,
    user: {
      additionalFields: {
        // Accepted from the client at signup, then sanitised in databaseHooks.
        role: {
          type: "string",
          required: false,
          defaultValue: "user",
          input: true,
        },
        sellerStatus: {
          type: "string",
          required: false,
          input: false,
        },
        businessName: {
          type: "string",
          required: false,
          defaultValue: "",
          input: true,
        },
        businessDescription: {
          type: "string",
          required: false,
          defaultValue: "",
          input: false,
        },
        phone: {
          type: "string",
          required: false,
          defaultValue: "",
          input: false,
        },
        address: {
          type: "string",
          required: false,
          defaultValue: "",
          input: false,
        },
        isBanned: {
          type: "boolean",
          required: false,
          defaultValue: false,
          input: false,
        },
        wishlist: {
          type: "string[]",
          required: false,
          defaultValue: [],
          input: false,
        },
      },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== "/sign-up/email") return;
        const password =
          typeof ctx.body?.password === "string" ? ctx.body.password : "";
        if (
          password.length < 6 ||
          !/[A-Z]/.test(password) ||
          !/[a-z]/.test(password)
        ) {
          throw new APIError("BAD_REQUEST", {
            message:
              "Password must be at least 6 characters and include an uppercase and a lowercase letter.",
          });
        }
        // Never let a public signup request smuggle privileged fields.
        if (ctx.body && typeof ctx.body === "object") {
          const body = ctx.body as Record<string, unknown>;
          delete body.sellerStatus;
          delete body.isBanned;
          delete body.wishlist;
          const requested =
            typeof body.role === "string" ? body.role.toLowerCase() : "user";
          body.role = SIGNUP_ROLES.includes(requested as SignupRole)
            ? requested
            : "user";
        }
      }),
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            const requested =
              typeof user.role === "string" ? user.role.toLowerCase() : "user";
            const role: SignupRole = SIGNUP_ROLES.includes(
              requested as SignupRole,
            )
              ? (requested as SignupRole)
              : "user";
            return {
              data: {
                ...user,
                role,
                sellerStatus: role === "seller" ? "pending" : null,
                businessName:
                  typeof user.businessName === "string"
                    ? user.businessName.trim().slice(0, 100)
                    : "",
                businessDescription: "",
                phone: "",
                address: "",
                isBanned: false,
                wishlist: [],
              },
            };
          },
          after: async (user) => {
            if (user.role !== "seller") return;
            try {
              const mongoDb = await getMongoDb();
              const now = new Date();
              const businessName =
                typeof user.businessName === "string" && user.businessName.trim()
                  ? user.businessName.trim().slice(0, 100)
                  : (user.name || "New seller").slice(0, 100);
              await mongoDb.collection("sellerApplications").insertOne({
                userId: new ObjectId(String(user.id)),
                businessName,
                businessDescription:
                  "Seller account created at signup — waiting for the seller to complete the application details.",
                nidOrDocument: "",
                status: "pending",
                autoCreated: true,
                reviewedBy: null,
                reviewedAt: null,
                rejectionReason: "",
                createdAt: now,
                updatedAt: now,
              });
            } catch (error) {
              console.error(
                "Could not create pending seller application:",
                error instanceof Error ? error.message : error,
              );
            }
          },
        },
      },
    },
    plugins: [
      jwt({
        jwt: {
          issuer: (process.env.AUTH_JWT_ISSUER || "bechedaw").trim(),
          audience: (process.env.AUTH_JWT_AUDIENCE || "bechedaw-api").trim(),
          expirationTime: "1h",
          definePayload: ({ user }) => ({ email: user.email }),
        },
      }),
    ],
  });
}

type AuthInstance = ReturnType<typeof createAuth>;

const globalForAuth = globalThis as unknown as {
  __bechedawAuth?: AuthInstance;
};

/** Better Auth is created once per process (and survives Next dev reloads). */
export function getAuth(): AuthInstance {
  if (!globalForAuth.__bechedawAuth) {
    globalForAuth.__bechedawAuth = createAuth();
  }
  return globalForAuth.__bechedawAuth;
}

export type Auth = AuthInstance;
