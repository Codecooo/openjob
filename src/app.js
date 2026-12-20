import 'dotenv/config';
import express from 'express';
import routes from './routes/index.js';
import { errorHandler, notFound } from './middleware/error-handler.js';
import { MulterError } from 'multer';
import CacheService from './cache/cache.service.js';

const app = express();
export const cacheService = new CacheService();

app.use(express.json());
app.use(routes);

app.use((err, req, res, next) => {
  if (err instanceof MulterError || err.message === 'Only PDF file is required') {
    return res.status(400).json({ status: 'failed', message: err.message });
  }
  next(err);
});

app.use('/upload', express.static('src/services/uploads/files/images'));
app.use(notFound);
app.use(errorHandler);

export default app;
