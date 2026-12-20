import bcrypt from 'bcryptjs';
import pool from '../db/pool.js';
import { findOne } from '../services/records.service.js';
import { fail, respond, addCachingHeader, addDatabaseHeader } from '../utils/http.js';
import { cacheService } from '../app.js';


export async function register(req, res) {
  const { name, email, password, role } = req.body;
  const passwordHash = await bcrypt.hash(password, 12);
  const { rows: insertedUsers } = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO NOTHING
     RETURNING *`,
    [name, email.toLowerCase(), passwordHash, role],
  );
  let user = insertedUsers[0];
  if (!user) {
    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      throw fail(409, 'An account with this email already exists');
    }
  }
  const { password_hash: _passwordHash, ...publicUser } = user;
  respond(res, publicUser, 201, 'User registered successfully');
}

export async function getUser(req, res) {
  const cacheKey = `users:${req.params.id}`;

  try {
    const user = await cacheService.get(cacheKey);
    respond(addCachingHeader(res), JSON.parse(user), 200, 'success');
  } catch (error) {
    const user = await findOne('users', req.params.id);
    if (!user) throw fail(404, 'User not found');
    const { password_hash: _passwordHash, ...publicUser } = user;

    await cacheService.set(cacheKey, JSON.stringify(publicUser));
    respond(addDatabaseHeader(res), publicUser);
  }
}
