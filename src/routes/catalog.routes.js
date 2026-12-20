import { Router } from 'express';
import {
  categoriesController,
  companiesController,
} from '../controllers/catalog.controller.js';
import { categorySchema, companySchema } from '../config/validation.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';

function createCatalogRouter(controller, schema) {
  const router = Router();
  router.get('/', controller.list);
  router.get('/:id', controller.get);
  router.post('/', authenticate, validate(schema), controller.create);
  router.put('/:id', authenticate, validate(schema.fork(
    Object.keys(schema.describe().keys),
    (field) => field.optional(),
  ).min(1)), controller.update);
  router.delete('/:id', authenticate, controller.remove);
  return router;
}

export const companiesRouter = createCatalogRouter(companiesController, companySchema);
export const categoriesRouter = createCatalogRouter(categoriesController, categorySchema);
