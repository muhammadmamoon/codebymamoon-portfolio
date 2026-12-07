import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

// One Prisma client per server process (survives hot reloads in dev).
// The MariaDB driver works with every MySQL server, including Hostinger MySQL.
const g = globalThis;

function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set. Add it to .env (see .env.example).');
  let u;
  try { u = new URL(url); } catch { throw new Error('DATABASE_URL is not a valid mysql:// URL (URL-encode special characters in the password).'); }
  const adapter = new PrismaMariaDb({
    host: u.hostname,
    port: Number(u.port || 3306),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: decodeURIComponent(u.pathname.replace(/^\//, '')),
    connectionLimit: Number(process.env.DB_POOL_SIZE || 5),
    connectTimeout: 10000,
    acquireTimeout: 15000,
    allowPublicKeyRetrieval: true,
    ...(u.searchParams.get('ssl') === 'true' ? { ssl: { rejectUnauthorized: false } } : {}),
  });
  return new PrismaClient({ adapter });
}

export const prisma = new Proxy({}, {
  get(_, prop) {
    if (!g.__prisma) g.__prisma = createClient();
    return g.__prisma[prop];
  },
});

// Call before queries: makes sure the admin user and default content exist (once per process).
export async function connectDB() {
  if (!g.__seeded) {
    g.__seeded = import('./seed.js').then((s) => s.ensureSeed()).catch((err) => {
      g.__seeded = null;
      throw err;
    });
  }
  await g.__seeded;
  return prisma;
}

// JSON-safe rows for the browser. Adds `_id` (string) and keeps `order`, so the
// admin UI works the same with MySQL ids.
export function toPlain(row) {
  if (Array.isArray(row)) return row.map(toPlain);
  if (!row || typeof row !== 'object') return row;
  const out = JSON.parse(JSON.stringify(row));
  if (out.id !== undefined) out._id = String(out.id);
  delete out.passwordHash;
  return out;
}

export const parseId = (v) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 && n < 2 ** 31 ? n : null;
};
