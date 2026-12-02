import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Product } from '../../domain/product.model';
import { ProductCardList } from './product-card-list';

describe('ProductCardList', () => {
  const product: Product = {
    id: 'trj-crd',
    name: 'Tarjeta Crédito',
    description: 'Tarjeta de consumo bajo la modalidad de crédito',
    logo: 'https://example.com/logo.png',
    dateRelease: '2026-12-02',
    dateRevision: '2027-12-02',
  };

  let fixture: ComponentFixture<ProductCardList>;
  let host: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(ProductCardList);
    host = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('products', [product]);
    await fixture.whenStable();
  });

  it('should render a card per product with its dates', () => {
    const cards = host.querySelectorAll('[aria-label="Productos financieros"] > li');

    expect(cards).toHaveLength(1);
    expect(cards[0].querySelector('h3')?.textContent).toBe('Tarjeta Crédito');
    expect(cards[0].textContent).toContain('02/12/2026');
    expect(cards[0].textContent).toContain('02/12/2027');
  });

  it('should render hidden skeleton cards while loading', async () => {
    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('skeletonRows', 2);
    await fixture.whenStable();

    const cards = Array.from(host.querySelectorAll('li'));

    expect(cards).toHaveLength(2);
    expect(cards.every((card) => card.getAttribute('aria-hidden') === 'true')).toBe(true);
    expect(host.textContent).not.toContain('Tarjeta Crédito');
  });
});
