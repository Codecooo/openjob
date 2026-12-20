import pool from '../db/pool.js';
import { isUuid } from '../utils/http.js';

export async function findOne(table, id) {
  if (!isUuid(id)) return null;
  const { rows } = await pool.query(`SELECT * FROM ${table} WHERE id = $1`, [id]);
  return rows[0] ?? null;
}

export async function listRecords(table, orderBy = 'created_at DESC') {
  const { rows } = await pool.query(`SELECT * FROM ${table} ORDER BY ${orderBy}`);
  return rows;
}

export async function insertRecord(table, values) {
  const columns = Object.keys(values);
  const placeholders = columns.map((_, index) => `$${index + 1}`);
  const { rows } = await pool.query(
    `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING *`,
    columns.map((column) => values[column]),
  );
  return rows[0];
}

export async function updateRecord(table, id, values) {
  if (!isUuid(id)) return null;
  const columns = Object.keys(values);
  const assignments = columns.map((column, index) => `${column} = $${index + 1}`);
  assignments.push('updated_at = now()');
  const { rows } = await pool.query(
    `UPDATE ${table} SET ${assignments.join(', ')} WHERE id = $${columns.length + 1} RETURNING *`,
    [...columns.map((column) => values[column]), id],
  );
  return rows[0] ?? null;
}

export async function deleteRecord(table, id) {
  if (!isUuid(id)) return null;
  const { rows } = await pool.query(`DELETE FROM ${table} WHERE id = $1 RETURNING id`, [id]);
  return rows[0] ?? null;
}
