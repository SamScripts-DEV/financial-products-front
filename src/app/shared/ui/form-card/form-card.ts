import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BackLink } from '../back-link/back-link';

let nextFormCardId = 0;

@Component({
  selector: 'app-form-card',
  imports: [BackLink, RouterLink],
  template: `
    <div class="form-card">
      <a app-back-link class="form-card__back" [routerLink]="backUrl()">{{ backLabel() }}</a>

      <section class="form-card__card" [attr.aria-labelledby]="headingId">
        <header class="form-card__header">
          <h1 class="form-card__title" [id]="headingId">{{ heading() }}</h1>
        </header>

        <div class="form-card__body">
          <ng-content />
        </div>
      </section>
    </div>
  `,
  styles: `
    @use 'abstracts' as *;

    .form-card {
      display: flex;
      flex-direction: column;
      gap: space(2);
      max-inline-size: 720px;
      margin-inline: auto;
    }

    .form-card__back {
      align-self: flex-start;
    }

    .form-card__card {
      border-radius: var(--radius-lg);
      background: token('surface-card');
      box-shadow: var(--shadow-sm);
    }

    .form-card__header {
      padding: space(6) space(4);
      border-block-end: 1px solid token('color-border-strong');
      text-align: center;
    }

    .form-card__title {
      font-size: var(--font-size-xl);
    }

    .form-card__body {
      padding: space(6) space(4);

      @include respond-to('md') {
        padding: space(8) space(10);
      }
    }
  `,
})
export class FormCard {
  readonly heading = input.required<string>();
  readonly backUrl = input.required<string>();
  readonly backLabel = input('Volver al listado');

  protected readonly headingId = `form-card-heading-${nextFormCardId++}`;
}
