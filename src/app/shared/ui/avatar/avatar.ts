import { NgOptimizedImage } from '@angular/common';
import { Component, computed, input, linkedSignal } from '@angular/core';
import { getInitials } from '../../utils/text.utils';

@Component({
  selector: 'app-avatar',
  imports: [NgOptimizedImage],
  template: `
    <span class="avatar" role="img" [attr.aria-label]="label()">
      @if (showImage()) {
        <img class="avatar__image" [ngSrc]="src()" alt="" fill (error)="imageFailed.set(true)" />
      } @else {
        <span aria-hidden="true">{{ initials() }}</span>
      }
    </span>
  `,
  styles: `
    @use 'abstracts' as *;

    :host {
      display: inline-flex;
    }

    .avatar {
      position: relative;
      display: inline-flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      inline-size: space(10);
      block-size: space(10);
      overflow: hidden;
      border-radius: var(--radius-full);
      background: token('surface-avatar');
      color: token('color-text-avatar');
      font-size: var(--font-size-xs);
      font-weight: var(--font-weight-bold);
    }

    .avatar__image {
      object-fit: cover;
    }
  `,
})
export class Avatar {
  readonly src = input.required<string>();
  readonly name = input.required<string>();

  protected readonly imageFailed = linkedSignal({
    source: this.src,
    computation: () => false,
  });

  protected readonly showImage = computed(() => this.src().length > 0 && !this.imageFailed());
  protected readonly initials = computed(() => getInitials(this.name()));
  protected readonly label = computed(() => `Logo de ${this.name()}`);
}
