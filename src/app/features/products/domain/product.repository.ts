import { Observable } from 'rxjs';
import { Product } from './product.model';

export abstract class ProductRepository {
  abstract getAll(): Observable<readonly Product[]>;
  abstract create(product: Product): Observable<Product>;
  abstract update(product: Product): Observable<Product>;
  abstract remove(id: string): Observable<void>;
  abstract verifyId(id: string): Observable<boolean>;
}
