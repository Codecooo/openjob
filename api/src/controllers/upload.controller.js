import { createReadStream } from 'node:fs';
import { unlink } from 'node:fs/promises';
import { UPLOAD_FOLDER } from '../config/storage.config.js';
import pool from '../db/pool.js';
import { findOne } from '../services/records.service.js';
import { fail, isUuid, respond } from '../utils/http.js';
import { resolve } from 'node:path';


export const uploadDocument = async (req, res, next) => {
    if (!req.file) {
        throw fail(400, 'File is required');
    }

    const user = await findOne('users', req.user.id);
    if (!user) throw fail(404, 'User not found');

    const host = process.env.HOST || 'localhost';
    const port = process.env.PORT || 3000;
    const encodedFilename = encodeURIComponent(req.file.filename);
    const fileLocation = `http://${host}:${port}/uploads/${encodedFilename}`;

    const documentId = crypto.randomUUID();
    await pool.query('INSERT INTO documents (id, user_id, filename, file_location) VALUES ($1, $2, $3, $4)',
        [documentId, user.id, req.file.filename, fileLocation]);

    const response = {
        documentId: documentId,
        filename: req.file.filename,
        originalName: req.file.filename,
        size: req.file.size
    };

    respond(res, response, 201, 'success');
};

export const getDocumentById = async (req, res, next) => {
    if (!req.params.documentId || !isUuid(req.params.documentId)) {
        throw fail(404, 'Invalid ID, failed');
    }

    const { rows } = await pool.query(
        'SELECT filename FROM documents WHERE id = $1',
        [req.params.documentId]
    );

    if (rows.length === 0) {
        throw fail(404, 'No document found');
    }

    const stream = getStreamPdf(res, rows[0].filename);

    stream.on('error', (err) => {
        if (!res.headersSent) {
            next(fail(err.code === 'ENOENT' ? 404 : 500, 'PDF file not found'));
        }
    });

    stream.pipe(res);
};

function getStreamPdf(res, filename) {
    const filepath = resolve(UPLOAD_FOLDER, filename);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${filename}"`);

    return createReadStream(filepath);
}

export const getAllDocumentsByUser = async (req, res, next) => {
    const { rows } = await pool.query('SELECT * FROM documents');
    if (!rows[0]) {
        throw fail(404, 'No file yet');
    }

    const fileLocations = rows.map(f => f.file_location);
    respond(res, { documents: fileLocations }, 200, 'success');
}

export const deleteDocument = async (req, res, next) => {
    if (!req.params.documentId || !isUuid(req.params.documentId)) {
        throw fail(404, 'No document found');
    }

    const { rows } = await pool.query('SELECT filename FROM documents WHERE id = $1', [req.params.documentId]);
    if (!rows[0]) {
        throw fail(404, 'No document found');
    }

    const filepath = resolve(UPLOAD_FOLDER, rows[0].filename);
    try {
        await unlink(filepath);
    } catch (error) {
        if (error.code !== 'ENOENT') {
            throw error;
        }
    }

    await pool.query('DELETE FROM documents WHERE id = $1', [req.params.documentId]);

    respond(res, {}, 200, 'success');
}