import { MongoClient, type Db } from "mongodb";

/**
 * Process-local MongoDB singleton for the Next.js app (Better Auth only).
 * The connection promise is cached, a rejected attempt resets the cache, and
 * the client is never closed after individual requests — preventing
 * MongoTopologyClosedError in dev hot-reloads and serverless invocations.
 */

type MongoCache = {
  client: MongoClient | null;
  db: Db | null;
  promise: Promise<Db> | null;
};

const globalForMongo = globalThis as unknown as { __bechedawMongo?: MongoCache };

const cache: MongoCache = (globalForMongo.__bechedawMongo ??= {
  client: null,
  db: null,
  promise: null,
});

export function getMongoDatabaseName() {
  return process.env.MONGODB_DATABASE || process.env.MONGODB_DB || "bechedaw";
}

function mongoUri() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured");
  return uri;
}

function createClient() {
  return new MongoClient(mongoUri(), {
    maxPoolSize: 10,
    minPoolSize: 1,
    serverSelectionTimeoutMS: 10000,
    retryWrites: true,
  });
}

/**
 * Synchronous Db handle for Better Auth's MongoDB adapter. The driver connects
 * lazily on the first operation and shares the same cached client.
 */
export function getMongoDbSync(): Db {
  if (!cache.client) cache.client = createClient();
  if (!cache.db) cache.db = cache.client.db(getMongoDatabaseName());
  return cache.db;
}

/** Resolves a connected database handle, reusing the cached connection. */
export async function getMongoDb(): Promise<Db> {
  if (cache.db && cache.client) return cache.db;
  if (!cache.promise) {
    const currentClient = cache.client ?? createClient();
    cache.client = currentClient;
    cache.promise = currentClient
      .connect()
      .then((connected) => {
        cache.db = connected.db(getMongoDatabaseName());
        return cache.db;
      })
      .catch((error) => {
        // Reset the rejected promise so the next call retries. The client is
        // kept alive because Better Auth's adapter binds to this same client.
        cache.promise = null;
        throw error;
      });
  }
  return cache.promise;
}

export default getMongoDb;
