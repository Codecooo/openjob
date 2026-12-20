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
    `SELECT a.id, a.user_id, a.job_id, a.status, a.created_at, a.updated_at,
            j.title, j.description, j.job_type, j.experience_level,
            j.location_type, j.location_city, j.salary_min, j.salary_max,
            c.name AS company_name
     FROM applications a
     JOIN jobs j ON j.id = a.job_id
     JOIN companies c ON c.id = j.company_id
     WHERE a.user_id = $1
     ORDER BY a.created_at DESC`,
    [req.user.id],
  );
  respond(res, { applications: rows });
}
