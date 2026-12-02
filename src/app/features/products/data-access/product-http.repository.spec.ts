import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { Product } from '../domain/product.model';
import { ProductRepository } from '../domain/product.repository';
import { ProductDto } from './product.dto';
import { ProductHttpRepository } from './product-http.repository';

describe('ProductHttpRepository', () => {
  const PRODUCTS_URL = '/bp/products';

  const dto: ProductDto = {
    id: 'trj-crd',
    name: 'Tarjeta Crédito',
    description: 'Tarjeta de consumo bajo la modalidad de crédito',
    logo: 'https://example.com/logo.png',
    date_release: '2026-12-02',
    date_revision: '2027-12-02',
  };

  const product: Product = {
    id: 'trj-crd',
    name: 'Tarjeta Crédito',
    description: 'Tarjeta de consumo bajo la modalidad de crédito',
    logo: 'https://example.com/logo.png',
    dateRelease: '2026-12-02',
    dateRevision: '2027-12-02',
  };

  let repository: ProductRepository;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ProductRepository, useClass: ProductHttpRepository },
      ],
    });
    repository = TestBed.inject(ProductRepository);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should get all products mapped to the domain', async () => {
    const result = firstValueFrom(repository.getAll());

    httpMock.expectOne({ method: 'GET', url: PRODUCTS_URL }).flush({ data: [dto] });

    expect(await result).toEqual([product]);
  });

  it('should post the product as a dto and map the response', async () => {
    const result = firstValueFrom(repository.create(product));

    const request = httpMock.expectOne({ method: 'POST', url: PRODUCTS_URL });
    request.flush({ message: 'Product added successfully', data: dto });

    expect(request.request.body).toEqual(dto);
    expect(await result).toEqual(product);
  });

  it('should put the product as a dto and map the response', async () => {
    const result = firstValueFrom(repository.update(product));

    const request = httpMock.expectOne({ method: 'PUT', url: PRODUCTS_URL });
    request.flush({ message: 'Product updated successfully', data: dto });

    expect(request.request.body).toEqual(dto);
    expect(await result).toEqual(product);
  });

  it('should delete the product by id', async () => {
    const result = firstValueFrom(repository.remove('trj-crd'));

    httpMock
      .expectOne({ method: 'DELETE', url: `${PRODUCTS_URL}?id=trj-crd` })
      .flush({ message: 'Product successfully removed' });

    expect(await result).toBeUndefined();
  });

  it.each([true, false])('should return %s when verifying an id', async (exists) => {
    const result = firstValueFrom(repository.verifyId('trj-crd'));

    httpMock
      .expectOne({ method: 'GET', url: `${PRODUCTS_URL}/verification?id=trj-crd` })
      .flush(exists);

    expect(await result).toBe(exists);
  });
});
