import pool from '../db/pool.js';
import {
  deleteRecord,
  findOne,
  insertRecord,
  updateRecord,
} from '../services/records.service.js';
import { fail, isUuid, respond, addCachingHeader, addDatabaseHeader } from '../utils/http.js';
import { cacheService } from '../app.js';
import ApplicationService from '../services/applications.service.js';

export async function createApplication(req, res) {
  const { rows: existing } = await pool.query(
    'SELECT id FROM applications WHERE user_id = $1 AND job_id = $2',
    [req.user.id, req.body.job_id],
  );
  if (existing[0]) {
    throw fail(400, 'You have already applied for this job');
  }

  const { rows } = await pool.query(
    `INSERT INTO applications (user_id, job_id, status)
    VALUES ($1, $2, 'pending')
    RETURNING *`,
    [req.user.id, req.body.job_id]
  );

  const application = rows[0];

  await ApplicationService.sendMessage(
    'application:jobs',
    JSON.stringify({ application_id: application.id })
  );
  await Promise.all([
    cacheService.delete(`applicationsUser:${req.user.id}`),
    cacheService.delete(`applicationsJob:${req.body.job_id}`),
    cacheService.delete('applications:all'),
  ]);
  respond(addDatabaseHeader(res), application, 201, 'Application created successfully');
}

export async function listApplications(req, res) {
  const cacheKey = 'applications:all';

  try {
    const all = await cacheService.get(cacheKey);
    respond(addCachingHeader(res), JSON.parse(all), 200, 'success');
  } catch (error) {
    const { rows } = await pool.query(
      `SELECT a.id, a.user_id, a.job_id, a.status, a.created_at, a.updated_at,
              u.name AS user_name, u.email AS user_email,
              j.title AS job_title, j.job_type, j.experience_level, j.location_type,
              c.name AS company_name
       FROM applications a
       JOIN users u ON u.id = a.user_id
       JOIN jobs j ON j.id = a.job_id
       JOIN companies c ON c.id = j.company_id
       ORDER BY a.created_at DESC`
    );
    const payload = { applications: rows };
    await cacheService.set(cacheKey, JSON.stringify(payload));
    respond(addDatabaseHeader(res), payload);
  }
}

export async function listApplicationsByUser(req, res) {
  if (!isUuid(req.params.userId)) return respond(res, { applications: [] });
  
  const cacheKey = `applicationsUser:${req.params.userId}`;
  try {
    const applications = await cacheService.get(cacheKey);
    respond(addCachingHeader(res), JSON.parse(applications), 200, 'success');
  } catch (error) {
    const { rows } = await pool.query(
    'SELECT * FROM applications WHERE user_id = $1 ORDER BY created_at DESC',
    [req.params.userId],
    );

    const payload = { applications: rows };
    await cacheService.set(cacheKey, JSON.stringify(payload));
    respond(addDatabaseHeader(res), payload);
  }
}

export async function listApplicationsByJob(req, res) {
  if (!isUuid(req.params.jobId)) return respond(res, { applications: [] });
  
  const cacheKey = `applicationsJob:${req.params.jobId}`;
  try {
    const applications = await cacheService.get(cacheKey);
    respond(addCachingHeader(res), JSON.parse(applications), 200, 'success');
  } catch (error) {
    const { rows } = await pool.query(
    'SELECT * FROM applications WHERE job_id = $1 ORDER BY created_at DESC',
    [req.params.jobId],
    );

    const payload = { applications: rows };
    await cacheService.set(cacheKey, JSON.stringify(payload));
    respond(addDatabaseHeader(res), payload);
  }
}

export async function getApplication(req, res) {
  const cacheKey = `applications:${req.params.id}`;

  try {
    const application = await cacheService.get(cacheKey);
    respond(addCachingHeader(res), JSON.parse(application), 200, 'success');
  } catch (error) {
    const application = await findOne('applications', req.params.id);
    if (!application) throw fail(404, 'Application not found');

    await cacheService.set(cacheKey, JSON.stringify(application));
    respond(addDatabaseHeader(res), application);
  }
}

export async function updateApplication(req, res) {
  const application = await updateRecord('applications', req.params.id, req.body);
  if (!application) throw fail(404, 'Application not found');
  await Promise.all([
    cacheService.delete(`applications:${req.params.id}`),
    cacheService.delete('applications:all'),
    cacheService.delete(`applicationsUser:${application.user_id}`),
    cacheService.delete(`applicationsJob:${application.job_id}`),
  ]);
  respond(res, application, 200, 'Application updated successfully');
}

export async function deleteApplication(req, res) {
  if (!isUuid(req.params.id)) throw fail(404, 'Application not found');
  const { rows } = await pool.query(
    'DELETE FROM applications WHERE id = $1 RETURNING *',
    [req.params.id],
  );
  const application = rows[0];
  if (!application) throw fail(404, 'Application not found');
  await Promise.all([
    cacheService.delete(`applications:${req.params.id}`),
    cacheService.delete('applications:all'),
    cacheService.delete(`applicationsUser:${application.user_id}`),
    cacheService.delete(`applicationsJob:${application.job_id}`),
  ]);
  respond(res, application, 200, 'Application deleted successfully');
}
