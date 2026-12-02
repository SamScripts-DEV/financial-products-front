import { Component, input } from '@angular/core';

export type SkeletonShape = 'rect' | 'circle';

@Component({
  selector: 'app-skeleton',
  template: '',
  host: {
    class: 'skeleton',
    'aria-hidden': 'true',
    '[class.skeleton--circle]': 'shape() === "circle"',
    '[style.width]': 'width()',
    '[style.height]': 'height()',
  },
  styles: `
    @use 'abstracts' as *;

    :host {
      display: block;
      max-inline-size: 100%;
      border-radius: var(--radius-sm);
      background: token('surface-skeleton');
      animation: skeleton-pulse calc(var(--duration-slow) * 5) ease-in-out infinite;
    }

    :host(.skeleton--circle) {
      border-radius: var(--radius-full);
    }

    @keyframes skeleton-pulse {
      50% {
        opacity: 0.45;
      }
    }
  `,
})
export class Skeleton {
  readonly width = input('100%');
  readonly height = input('1rem');
  readonly shape = input<SkeletonShape>('rect');
}
