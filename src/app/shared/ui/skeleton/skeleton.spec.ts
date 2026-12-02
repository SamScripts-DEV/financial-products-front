import { TestBed } from '@angular/core/testing';
import { Skeleton } from './skeleton';

describe('Skeleton', () => {
  it('should render a hidden block with the given size and shape', async () => {
    const fixture = TestBed.createComponent(Skeleton);
    const host = fixture.nativeElement as HTMLElement;

    fixture.componentRef.setInput('width', '40px');
    fixture.componentRef.setInput('height', '40px');
    fixture.componentRef.setInput('shape', 'circle');
    await fixture.whenStable();

    expect(host.getAttribute('aria-hidden')).toBe('true');
    expect(host.style.width).toBe('40px');
    expect(host.style.height).toBe('40px');
    expect(host.classList).toContain('skeleton--circle');
  });
});
