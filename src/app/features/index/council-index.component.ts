import { Component, output, signal } from '@angular/core';
import { ALL_16_PERSONAS } from '../../core/data/personas.data';

@Component({
  selector: 'app-council-index',
  standalone: true,
  templateUrl: './council-index.component.html',
  styles: [
    `
      .card-scene {
        perspective: 1400px;
      }

      .card-inner {
        position: relative;
        width: 100%;
        height: 100%;
        transform-style: preserve-3d;
        transition: transform 0.72s cubic-bezier(0.22, 1, 0.36, 1);
      }

      .card-inner.is-flipped {
        transform: rotateY(180deg);
      }

      .card-face {
        position: absolute;
        inset: 0;
        backface-visibility: hidden;
        -webkit-backface-visibility: hidden;
      }

      .card-back {
        transform: rotateY(180deg);
      }

      .card-inner.is-flipped .card-front {
        pointer-events: none;
      }

      .card-inner:not(.is-flipped) .card-back {
        pointer-events: none;
      }
    `,
  ],
})
export class CouncilIndexComponent {
  readonly convene = output<void>();
  readonly personas = ALL_16_PERSONAS;

  private readonly flippedCards = signal<ReadonlySet<string>>(new Set());

  isFlipped(mbti: string): boolean {
    return this.flippedCards().has(mbti);
  }

  toggleCard(mbti: string): void {
    this.flippedCards.update((current) => {
      const next = new Set(current);
      if (next.has(mbti)) {
        next.delete(mbti);
      } else {
        next.add(mbti);
      }
      return next;
    });
  }
}
