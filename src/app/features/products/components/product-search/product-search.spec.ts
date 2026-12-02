import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductSearch, SEARCH_DEBOUNCE_MS } from './product-search';

describe('ProductSearch', () => {
  let fixture: ComponentFixture<ProductSearch>;
  let input: HTMLInputElement;
  let emitted: string[];

  beforeEach(async () => {
    fixture = TestBed.createComponent(ProductSearch);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    input = host.querySelector<HTMLInputElement>('input[aria-label="Buscar productos"]')!;
    emitted = [];
    fixture.componentInstance.search.subscribe((query) => emitted.push(query));
  });

  afterEach(() => jest.useRealTimers());

  function type(value: string): void {
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  it('should emit only the last query after the debounce time', () => {
    jest.useFakeTimers();

    type('t');
    type('ta');
    type('tar');
    jest.advanceTimersByTime(SEARCH_DEBOUNCE_MS - 1);

    expect(emitted).toEqual([]);

    jest.advanceTimersByTime(1);

    expect(emitted).toEqual(['tar']);
  });

  it('should reflect a query set from outside', async () => {
    fixture.componentRef.setInput('query', 'credito');
    await fixture.whenStable();

    expect(input.value).toBe('credito');
  });
});
