import 'dotenv/config';
import { ensureDbReady, initializeDatabase } from './database.js';
import { ensureSeeded } from './seedData.js';

await ensureDbReady();
initializeDatabase();
ensureSeeded();
console.log('[Seed] Database initialized successfully.');
