import pool from '../db/pool.js';
import {
  deleteRecord,
  findOne,
  insertRecord,
  updateRecord,
} from '../services/records.service.js';
import { fail, isUuid, respond } from '../utils/http.js';

export async function listJobs(req, res) {
  const filters = [];
  const values = [];
  if (req.query.title) {
    values.push(`%${req.query.title}%`);
    filters.push(`j.title ILIKE $${values.length}`);
  }
  if (req.query['company-name']) {
    values.push(`%${req.query['company-name']}%`);
    filters.push(`c.name ILIKE $${values.length}`);
  }
  const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
  const { rows } = await pool.query(
    `SELECT j.id, j.company_id, j.category_id, j.title, j.job_type, j.experience_level,
            j.location_type, j.location_city, j.salary_min, j.salary_max,
            j.is_salary_visible, j.status, c.name AS company_name
     FROM jobs j
     JOIN companies c ON c.id = j.company_id
     ${where}
     ORDER BY j.created_at DESC`,
    values,
  );
  respond(res, { jobs: rows });
}

export async function listJobsByCompany(req, res) {
  if (!isUuid(req.params.companyId)) return respond(res, { jobs: [] });
  const { rows } = await pool.query(
    'SELECT * FROM jobs WHERE company_id = $1 ORDER BY created_at DESC',
    [req.params.companyId],
  );
  respond(res, { jobs: rows });
}

export async function listJobsByCategory(req, res) {
  if (!isUuid(req.params.categoryId)) return respond(res, { jobs: [] });
  const { rows } = await pool.query(
    'SELECT * FROM jobs WHERE category_id = $1 ORDER BY created_at DESC',
    [req.params.categoryId],
  );
  respond(res, { jobs: rows });
}

export async function getJob(req, res) {
  const job = await findOne('jobs', req.params.id);
  if (!job) throw fail(404, 'Job not found');
  respond(res, job);
}

export async function createJob(req, res) {
  const job = await insertRecord('jobs', {
    ...req.body,
    owner_user_id: req.user.id,
  });

  respond(res, job, 201, 'Job created successfully');
}

export async function updateJob(req, res) {
  const job = await updateRecord('jobs', req.params.id, req.body);
  if (!job) throw fail(404, 'Job not found');
  respond(res, job, 200, 'Job updated successfully');
}

export async function deleteJob(req, res) {
  const job = await deleteRecord('jobs', req.params.id);
  if (!job) throw fail(404, 'Job not found');
  respond(res, job, 200, 'Job deleted successfully');
}
