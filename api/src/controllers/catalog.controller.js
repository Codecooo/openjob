import pool from '../db/pool.js';
import {
  deleteRecord,
  findOne,
  insertRecord,
  listRecords,
  updateRecord,
} from '../services/records.service.js';
import { addCachingHeader, addDatabaseHeader, fail, respond } from '../utils/http.js';
import { cacheService } from '../app.js';

 
export function createCatalogController({
  table,
  singular,
  listKey,
  createMessage,
  updateMessage,
  deleteMessage,
  createRecord = (values) => insertRecord(table, values),
}) {
  return {
    async list(req, res) {
      const cacheKey = `${table}:all`;

      try {
        const all = await cacheService.get(cacheKey);
        respond(addCachingHeader(res), JSON.parse(all), 200, 'success');
      } catch (error) {
        const all = await listRecords(table);
        const payload = { [listKey]: all };
        await cacheService.set(cacheKey, JSON.stringify(payload));
        respond(addDatabaseHeader(res), payload);
      }
    },

    async get(req, res) {
      const cacheKey = `${table}:${req.params.id}`;

      try {
        const entity = await cacheService.get(cacheKey);
        respond(addCachingHeader(res), JSON.parse(entity), 200, 'success');
      } catch (error) {
        const item = await findOne(table, req.params.id);
        if (!item) throw fail(404, `${singular} not found`);

        await cacheService.set(cacheKey, JSON.stringify(item));
        respond(addDatabaseHeader(res), item); 
      }
    },

    async create(req, res) {
      const item = await createRecord(req.body);
      await cacheService.delete(`${table}:${item.id}`);
      await cacheService.delete(`${table}:all`);
      respond(res, item , 201, createMessage);
    },

    async update(req, res) {
      const item = await updateRecord(table, req.params.id, req.body);
      if (!item) throw fail(404, `${singular} not found`);
      await cacheService.delete(`${table}:${req.params.id}`);
      await cacheService.delete(`${table}:all`);
      respond(res, item, 200, updateMessage);
    },

    async remove(req, res) {
      const item = await deleteRecord(table, req.params.id);
      if (!item) throw fail(404, `${singular} not found`);
      await cacheService.delete(`${table}:${req.params.id}`);
      await cacheService.delete(`${table}:all`);
      respond(res, item, 200, deleteMessage);
    },
  };
}

export const companiesController = createCatalogController({
  table: 'companies',
  singular: 'Company',
  listKey: 'companies',
  createMessage: 'Company created successfully',
  updateMessage: 'Company updated successfully',
  deleteMessage: 'Company deleted successfully',
});

export const categoriesController = createCatalogController({
  table: 'categories',
  singular: 'Category',
  listKey: 'categories',
  createMessage: 'Category created successfully',
  updateMessage: 'Category updated successfully',
  deleteMessage: 'Category deleted successfully',
  async createRecord({ name }) {
    const { rows } = await pool.query(
      `INSERT INTO categories (name)
       VALUES ($1)
       ON CONFLICT (name) DO UPDATE SET updated_at = now()
       RETURNING *`,
      [name],
    );
    return rows[0];
  },
});
