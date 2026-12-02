import { inject, Injectable } from '@angular/core';
import { ProductRepository } from '../domain/product.repository';

import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Product } from '../domain/product.model';
import { DataResponse, MessageDataResponse, MessageResponse, ProductDto } from './product.dto';
import { toProduct, toProductDto } from './product.mapper';

const PRODUCTS_URL = `${environment.apiBaseUrl}/products`;
const VERIFICATION_URL = `${PRODUCTS_URL}/verification`;

@Injectable()
export class ProductHttpRepository implements ProductRepository {
  private readonly http = inject(HttpClient);

  getAll(): Observable<readonly Product[]> {
    return this.http
      .get<DataResponse<ProductDto[]>>(PRODUCTS_URL)
      .pipe(map(({ data }) => data.map(toProduct)));
  }

  create(product: Product): Observable<Product> {
    return this.http
      .post<MessageDataResponse<ProductDto>>(PRODUCTS_URL, toProductDto(product))
      .pipe(map(({ data }) => toProduct(data)));
  }

  update(product: Product): Observable<Product> {
    return this.http
      .put<MessageDataResponse<ProductDto>>(PRODUCTS_URL, toProductDto(product))
      .pipe(map(({ data }) => toProduct(data)));
  }

  remove(id: string): Observable<void> {
    return this.http
      .delete<MessageResponse>(PRODUCTS_URL, { params: { id } })
      .pipe(map(() => undefined));
  }

  verifyId(id: string): Observable<boolean> {
    return this.http.get<boolean>(VERIFICATION_URL, { params: { id } });
  }
}
