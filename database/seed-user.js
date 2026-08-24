import 'dotenv/config';
import bcrypt from 'bcryptjs';
import pool from '../src/config/database.js';

const name = process.env.SEED_USER_NAME || 'Test User';
const email = (process.env.SEED_USER_EMAIL || 'test@example.com').trim().toLowerCase();
const password = process.env.SEED_USER_PASSWORD || 'password123';

if (password.length < 8) {
  throw new Error('SEED_USER_PASSWORD must be at least 8 characters long.');
}

try {
  const [existingUsers] = await pool.execute(
    'SELECT id, name, email FROM users WHERE email = ? LIMIT 1',
    [email]
  );

  if (existingUsers.length > 0) {
    console.log(`User already exists: ${email}`);
  } else {
    const passwordHash = await bcrypt.hash(password, 12);
    await pool.execute(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, passwordHash]
    );
    console.log(`Created user: ${email}`);
  }

  console.log(`Try logging in with email: ${email}`);
  console.log(`Development password: ${password}`);
} finally {
  await pool.end();
}