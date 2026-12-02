import { Product } from '../domain/product.model';
import { ProductDto } from './product.dto';
import { toProduct, toProductDto } from './product.mapper';

describe('product.mapper', () => {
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

  it('should map a dto to a domain product', () => {
    expect(toProduct(dto)).toEqual(product);
  });

  it('should map a domain product to a dto', () => {
    expect(toProductDto(product)).toEqual(dto);
  });

  it('should keep the product after a round trip', () => {
    expect(toProduct(toProductDto(product))).toEqual(product);
  });

  it('should drop fields unknown to the domain', () => {
    const dtoWithExtra = { ...dto, author_id: 'bp-frontend-dev' };

    expect(toProduct(dtoWithExtra)).toEqual(product);
  });
});
