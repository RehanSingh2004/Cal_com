import { defineConfig } from 'prisma/config';
import * as fs from 'fs';
import * as path from 'path';

// Manually load .env since prisma.config.ts runs before dotenv
function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx < 0) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim();
      if (!process.env[key]) process.env[key] = val;
    }
  }
}

loadEnv();

export default defineConfig({
  migrations: {
    seed: 'node seed.js',
  },
  datasource: {
    url: process.env.DIRECT_URL!,
  },
});
