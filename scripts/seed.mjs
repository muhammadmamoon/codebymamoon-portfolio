// Seed / repair the database:  npm run seed                   (creates anything missing)
//                              npm run seed -- --reset-admin   (resets the admin password from .env)
import { config as loadEnv } from 'dotenv';

loadEnv({ path: ['.env.local', '.env'], quiet: true });
const { prisma } = await import('../lib/db.js');
const { ensureSeed } = await import('../lib/seed.js');
const { default: config } = await import('../lib/config.js');

const resetAdmin = process.argv.includes('--reset-admin');
try {
  const created = await ensureSeed({ resetAdmin });
  console.log(created.length ? `Seed complete: ${created.join(', ')}` : 'Nothing to seed — database already initialised.');
  if (resetAdmin) console.log(`Admin login: ${config.admin.email} (password from ADMIN_PASSWORD)`);
} catch (err) {
  console.error('Seed failed:', err.message);
  if (/doesn't exist|does not exist/i.test(err.message)) console.error('Tables are missing — run: npx prisma db push');
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
