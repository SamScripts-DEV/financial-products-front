import express from 'express';
import type { Router } from 'express';
import type { ProductController } from './product.controller.ts';

export function createProductRouter(controller: ProductController): Router {
  const router = express.Router();
  router.get('/verification', controller.verify);
  router.get('/', controller.findAll);
  router.post('/', controller.create);
  router.put('/', controller.update);
  router.delete('/', controller.remove);
  return router;
}
