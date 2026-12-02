import { HttpError } from '../errors/http-error.ts';
import type { ProductRepository } from './product.repository.ts';
import type { ProductDto, ProductRow } from './product.types.ts';
import { validateProduct, validateProductId } from './product.validator.ts';

export class ProductService {
  readonly #repository: ProductRepository;

  constructor(repository: ProductRepository) {
    this.#repository = repository;
  }

  findAll(authorId: string): ProductDto[] {
    return this.#repository.findAllByAuthor(authorId).map(toProductDto);
  }

  create(authorId: string, body: unknown): ProductDto {
    const product = validateProduct(body);
    if (this.#repository.exists(product.id)) {
      throw HttpError.badRequest('Product with that id already exists');
    }
    this.#repository.insert({ ...product, author_id: authorId });
    return product;
  }

  update(authorId: string, body: unknown): ProductDto {
    const product = validateProduct(body);
    this.#findOwnedProduct(product.id, authorId);
    this.#repository.update(product);
    return product;
  }

  remove(authorId: string, idParam: unknown): void {
    const id = validateProductId(idParam);
    this.#findOwnedProduct(id, authorId);
    this.#repository.delete(id);
  }

  verify(idParam: unknown): boolean {
    return this.#repository.exists(validateProductId(idParam));
  }

  #findOwnedProduct(id: string, authorId: string): ProductRow {
    const product = this.#repository.findById(id);
    if (!product) {
      throw HttpError.notFound('Not product found with that id');
    }
    if (product.author_id !== authorId) {
      throw HttpError.unauthorized('You must be the owner');
    }
    return product;
  }
}

function toProductDto({ author_id: _authorId, ...product }: ProductRow): ProductDto {
  return product;
}
