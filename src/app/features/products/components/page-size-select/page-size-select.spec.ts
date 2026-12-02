import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PageSize } from '../../state/page-size';
import { PageSizeSelect } from './page-size-select';

describe('PageSizeSelect', () => {
  let fixture: ComponentFixture<PageSizeSelect>;
  let select: HTMLSelectElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(PageSizeSelect);
    fixture.componentRef.setInput('size', 10);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    select = host.querySelector<HTMLSelectElement>('select[aria-label="Registros por página"]')!;
  });

  function choose(value: string): void {
    select.value = value;
    select.dispatchEvent(new Event('change'));
  }

  it('should render the options with the current size selected', () => {
    const options = Array.from(select.options, (option) => option.textContent?.trim());

    expect(options).toEqual(['5', '10', '20']);
    expect(select.value).toBe('10');
  });

  it('should update and emit the chosen size', () => {
    const emitted: PageSize[] = [];
    fixture.componentInstance.size.subscribe((size) => emitted.push(size));

    choose('20');

    expect(fixture.componentInstance.size()).toBe(20);
    expect(emitted).toEqual([20]);
  });

  it('should ignore values outside the options', () => {
    choose('99');

    expect(fixture.componentInstance.size()).toBe(10);
  });
});
