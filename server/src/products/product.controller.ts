import type { Request, Response } from 'express';
import { getAuthorId } from '../middlewares/author-id.middleware.ts';
import type { ProductService } from './product.service.ts';

const PRODUCT_MESSAGES = {
  added: 'Product added successfully',
  updated: 'Product updated successfully',
  removed: 'Product successfully removed',
} as const;

export class ProductController {
  readonly #service: ProductService;

  constructor(service: ProductService) {
    this.#service = service;
  }

  findAll = (_req: Request, res: Response): void => {
    res.json({ data: this.#service.findAll(getAuthorId(res)) });
  };

  create = (req: Request, res: Response): void => {
    const body: unknown = req.body;
    const data = this.#service.create(getAuthorId(res), body);
    res.json({ message: PRODUCT_MESSAGES.added, data });
  };

  update = (req: Request, res: Response): void => {
    const body: unknown = req.body;
    const data = this.#service.update(getAuthorId(res), body);
    res.json({ message: PRODUCT_MESSAGES.updated, data });
  };

  remove = (req: Request, res: Response): void => {
    this.#service.remove(getAuthorId(res), req.query['id']);
    res.json({ message: PRODUCT_MESSAGES.removed });
  };

  verify = (req: Request, res: Response): void => {
    res.json(this.#service.verify(req.query['id']));
  };
}
