import 'dotenv/config';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../db/pool.js';
import { fail, respond } from '../utils/http.js';

function makeAccessToken(userId) {
  return jwt.sign({ id: userId }, process.env.ACCESS_TOKEN_KEY, { expiresIn: '3h' });
}

function makeRefreshToken(userId) {
  return jwt.sign({ id: userId }, process.env.REFRESH_TOKEN_KEY);
}

export async function login(req, res) {
  const { rows } = await pool.query(
    'SELECT * FROM users WHERE email = $1',
    [req.body.email.toLowerCase()],
  );
  const user = rows[0];
  if (!user || !(await bcrypt.compare(req.body.password, user.password_hash))) {
    throw fail(401, 'Email or password is incorrect');
  }

  const accessToken = makeAccessToken(user.id);
  const refreshToken = makeRefreshToken(user.id);
  await pool.query(
    'INSERT INTO refresh_tokens (token, user_id) VALUES ($1, $2)',
    [refreshToken, user.id],
  );
  respond(res, { accessToken, refreshToken }, 200, 'Authentication successful');
}

function verifyRefreshToken(token) {
  let payload;
  try {
    payload = jwt.verify(token, process.env.REFRESH_TOKEN_KEY);
  } catch {
    throw fail(400, 'Refresh token is invalid');
  }
  if (typeof payload !== 'object' || typeof payload.id !== 'string') {
    throw fail(400, 'Refresh token is invalid');
  }
  return payload;
}

export async function refresh(req, res) {
  const { refreshToken } = req.body;
  const payload = verifyRefreshToken(refreshToken);
  const { rows } = await pool.query(
    'SELECT token FROM refresh_tokens WHERE token = $1 AND user_id = $2',
    [refreshToken, payload.id],
  );
  if (!rows[0]) throw fail(400, 'Refresh token is invalid or has been revoked');
  respond(res, {
    accessToken: makeAccessToken(payload.id),
    refreshToken,
  }, 200, 'Access token refreshed successfully');
}

export async function logout(req, res) {
  const { refreshToken } = req.body;
  const payload = verifyRefreshToken(refreshToken);
  const { rows } = await pool.query(
    'DELETE FROM refresh_tokens WHERE token = $1 AND user_id = $2 RETURNING token',
    [refreshToken, payload.id],
  );
  if (!rows[0]) throw fail(400, 'Refresh token is invalid or has been revoked');
  respond(res, {}, 200, 'Authentication deleted successfully');
}
