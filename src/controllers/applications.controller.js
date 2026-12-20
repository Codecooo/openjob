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
  const { rows } = await pool.query(
    `INSERT INTO applications (user_id, job_id, status)
    VALUES ($1, $2, 'pending')
    RETURNING id`,
    [req.user.id, req.body.job_id]
  );

  const applicationId = rows[0].id;

  await ApplicationService.sendMessage(
    'application:jobs',
    JSON.stringify({ application_id: applicationId })
  );
  await cacheService.delete(`applicationsUser:${req.user.id}`);
  respond(addDatabaseHeader(res), applicationId, 201, 'Application created successfully');
}

export async function listApplications(req, res) {
  const cacheKey = 'applications:all';

  try {
    const all = await cacheService.get(cacheKey);
    respond(addCachingHeader(res), JSON.parse(all), 200, 'success');
  } catch (error) {
    const { rows } = await pool.query('SELECT * FROM applications ORDER BY created_at DESC');
    await cacheService.set(cacheKey, JSON.stringify(rows));
    respond(addDatabaseHeader(res), { applications: rows });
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

    await cacheService.set(cacheKey, JSON.stringify(rows));
    respond(addDatabaseHeader(res), { applications: rows });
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

    await cacheService.set(cacheKey, JSON.stringify(rows));
    respond(addDatabaseHeader(res), { applications: rows });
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
  await cacheService.delete(`application:${req.params.id}`);
  await cacheService.delete(`application:all`);
  respond(res, application, 200, 'Application updated successfully');
}

export async function deleteApplication(req, res) {
  const application = await deleteRecord('applications', req.params.id);
  if (!application) throw fail(404, 'Application not found');
  await cacheService.delete(`application:${req.params.id}`);
  await cacheService.delete(`application:all`);
  respond(res, application, 200, 'Application deleted successfully');
}
