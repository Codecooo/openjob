import pool from '../db/pool.js';
import { insertRecord } from '../services/records.service.js';
import { fail, isUuid, respond, addCachingHeader, addDatabaseHeader } from '../utils/http.js';
import { cacheService } from '../app.js';


export async function createBookmark(req, res) {
  if (!isUuid(req.params.jobId)) throw fail(404, 'Job not found');
  const bookmark = await insertRecord('bookmarks', {
    user_id: req.user.id,
    job_id: req.params.jobId,
  });
  await cacheService.delete(`userBookmarks:${req.user.id}`);
  respond(res, bookmark, 201, 'Job bookmarked successfully');
}

export async function getBookmark(req, res) {
  const cacheKey = `bookmark:${req.params.id}`;

  try {
    const bookmark = await cacheService.get(cacheKey);
    respond(addCachingHeader(res), JSON.parse(bookmark), 200, 'success');
  } catch (error) {
    if (!isUuid(req.params.id) || !isUuid(req.params.jobId)) throw fail(404, 'Bookmark not found');
    const { rows } = await pool.query(
      'SELECT * FROM bookmarks WHERE id = $1 AND job_id = $2 AND user_id = $3',
      [req.params.id, req.params.jobId, req.user.id],
    );
    if (!rows[0]) throw fail(404, 'Bookmark not found');

    await cacheService.set(cacheKey, JSON.stringify(rows[0]));
    respond(addDatabaseHeader(res), rows[0]);
  }
}

export async function deleteBookmark(req, res) {
  if (!isUuid(req.params.jobId)) throw fail(404, 'Bookmark not found');
  const { rows } = await pool.query(
    'DELETE FROM bookmarks WHERE job_id = $1 AND user_id = $2 RETURNING id',
    [req.params.jobId, req.user.id],
  );
  if (!rows[0]) throw fail(404, 'Bookmark not found');
  await cacheService.delete(`bookmark:${rows[0].id}`);
  await cacheService.delete(`userBookmarks:${req.user.id}`);
  respond(res, { id: rows[0].id }, 200, 'Bookmark deleted successfully');
}

export async function listBookmarks(req, res) {
  const cacheKey = `userBookmarks:${req.user.id}`;

  try {
    const bookmarks = await cacheService.get(cacheKey);
    respond(addCachingHeader(res), JSON.parse(bookmarks), 200, 'success');
  } catch (error) {
    const { rows } = await pool.query(
      `SELECT j.*, b.id, b.user_id, b.job_id, b.created_at
       FROM bookmarks b
       JOIN jobs j ON j.id = b.job_id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [req.user.id],
    );

    const payload = { bookmarks: rows };
    await cacheService.set(cacheKey, JSON.stringify(payload));
    respond(addDatabaseHeader(res), payload);
  }
}
