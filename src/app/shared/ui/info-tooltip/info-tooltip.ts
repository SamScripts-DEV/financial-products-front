import { Component, input, signal } from '@angular/core';

let nextTooltipId = 0;

@Component({
  selector: 'app-info-tooltip',
  template: `
    <span class="info-tooltip" (mouseenter)="open.set(true)" (mouseleave)="open.set(false)">
      <button
        type="button"
        class="info-tooltip__trigger"
        [attr.aria-label]="label()"
        [attr.aria-describedby]="tooltipId"
        (focus)="open.set(true)"
        (blur)="open.set(false)"
        (keydown.escape)="open.set(false)"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="8" />
          <path d="M8 7.25v4M8 4.75v.25" />
        </svg>
      </button>
      <span
        class="info-tooltip__bubble"
        role="tooltip"
        [id]="tooltipId"
        [class.info-tooltip__bubble--open]="open()"
      >
        {{ text() }}
      </span>
    </span>
  `,
  styles: `
    @use 'abstracts' as *;

    .info-tooltip {
      position: relative;
      display: inline-flex;
    }

    .info-tooltip__trigger {
      display: inline-grid;
      place-items: center;
      inline-size: space(6);
      block-size: space(6);
      padding: 0;
      border: 0;
      border-radius: var(--radius-full);
      background: transparent;
      color: token('color-text-muted');
      cursor: help;

      @include focus-ring;

      svg {
        inline-size: space(4);
        block-size: space(4);
        fill: currentColor;
        stroke: token('color-text-inverse');
        stroke-width: 1.5;
        stroke-linecap: round;
      }
    }

    .info-tooltip__bubble {
      position: absolute;
      inset-block-start: calc(100% + #{space(1)});
      inset-inline-end: 0;
      z-index: var(--z-dropdown);
      inline-size: max-content;
      max-inline-size: 220px;
      padding: space(2) space(3);
      border-radius: var(--radius-sm);
      background: token('color-brand');
      color: token('color-text-inverse');
      font-size: var(--font-size-xs);
      font-weight: var(--font-weight-regular);
      line-height: 1.4;
      white-space: normal;
      visibility: hidden;
      opacity: 0;
      transition: opacity var(--duration-fast);

      &--open {
        visibility: visible;
        opacity: 1;
      }
    }
  `,
})
export class InfoTooltip {
  readonly text = input.required<string>();
  readonly label = input('Más información');

  protected readonly tooltipId = `info-tooltip-${nextTooltipId++}`;
  protected readonly open = signal(false);
}
