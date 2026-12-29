import dotenv from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { neon } from '@neondatabase/serverless';
import bcrypt from 'bcryptjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '../.env.local') });
const sql = neon(process.env.DATABASE_URL);

const password = 'admin123';
const hash = await bcrypt.hash(password, 12);

await sql.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, 'admin-1']);
console.log('✅ Password set for admin-1');

// Verify
const u = await sql.query('SELECT id, email, role FROM users WHERE id = $1', ['admin-1']);
console.log('User:', u[0]);

process.exit(0);
