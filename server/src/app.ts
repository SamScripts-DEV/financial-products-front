import express from 'express';
import type { Express } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { requireAuthorId } from './middlewares/author-id.middleware.ts';
import { errorHandler } from './middlewares/error-handler.middleware.ts';
import { ProductController } from './products/product.controller.ts';
import { ProductRepository } from './products/product.repository.ts';
import { createProductRouter } from './products/product.routes.ts';
import { ProductService } from './products/product.service.ts';

const PRODUCTS_BASE_PATH = '/bp/products';

export function createApp(db: DatabaseSync): Express {
  const controller = new ProductController(new ProductService(new ProductRepository(db)));
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());
  app.use(PRODUCTS_BASE_PATH, requireAuthorId, createProductRouter(controller));
  app.use(errorHandler);
  return app;
}
