import pool from '../db/pool.js';
import { findOne } from '../services/records.service.js';
import { fail, respond } from '../utils/http.js';

export async function getProfile(req, res) {
  const user = await findOne('users', req.user.id);
  if (!user) throw fail(404, 'User not found');
  const [{ rows: applications }, { rows: bookmarks }] = await Promise.all([
    pool.query('SELECT * FROM applications WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]),
    pool.query('SELECT * FROM bookmarks WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]),
  ]);
  const { password_hash: _passwordHash, ...publicUser } = user;
  respond(res, { ...publicUser, applications, bookmarks });
}

export async function getProfileApplications(req, res) {
  const { rows } = await pool.query(
    'SELECT * FROM applications WHERE user_id = $1 ORDER BY created_at DESC',
    [req.user.id],
  );
  respond(res, { applications: rows });
}
