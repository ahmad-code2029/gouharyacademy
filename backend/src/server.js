import 'dotenv/config';
import { createApp } from './app.js';
import prisma from './db/prisma.js';

const PORT = Number(process.env.PORT) || 5000;

for (const key of ['DATABASE_URL', 'ADMIN_API_KEY']) {
  if (!process.env[key]) {
    console.warn(`⚠️  ${key} is not set. Copy backend/.env.example to backend/.env and fill it in.`);
  }
}

const app = createApp();

const server = app.listen(PORT, () => {
  console.log(`🚀 Gouhary Academy API running on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health`);
});

async function shutdown(signal) {
  console.log(`\n${signal} received — shutting down…`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  // Force exit if connections hang
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
