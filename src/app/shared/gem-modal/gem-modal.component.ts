import { Component, DestroyRef, inject, model, output, signal } from '@angular/core';
import { DecisionSessionService } from '../../core/services/decision-session.service';

@Component({
  selector: 'app-gem-modal',
  standalone: true,
  templateUrl: './gem-modal.component.html',
  host: {
    '(document:keydown.escape)': 'close()',
  },
})
export class GemModalComponent {
  private readonly destroyRef = inject(DestroyRef);
  readonly session = inject(DecisionSessionService);

  readonly notice = model<string>('');
  readonly closed = output<void>();

  readonly isWatchingAd = signal(false);
  readonly adSecondsLeft = signal(0);

  private adTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.clearAdTimer());
  }

  close(): void {
    if (this.isWatchingAd()) return;
    this.notice.set('');
    this.closed.emit();
  }

  purchaseGems(amount: number): void {
    if (this.isWatchingAd()) return;
    this.session.addGems(amount);
    this.notice.set(`+${amount} gems`);
  }

  watchAdForGems(): void {
    if (this.isWatchingAd()) return;
    this.isWatchingAd.set(true);
    this.adSecondsLeft.set(3);
    this.notice.set('');

    this.adTimer = setInterval(() => {
      const next = this.adSecondsLeft() - 1;
      if (next <= 0) {
        this.clearAdTimer();
        this.isWatchingAd.set(false);
        this.adSecondsLeft.set(0);
        this.session.addGems(1);
        this.notice.set('+1 gem');
      } else {
        this.adSecondsLeft.set(next);
      }
    }, 1000);
  }

  private clearAdTimer(): void {
    if (this.adTimer !== null) {
      clearInterval(this.adTimer);
      this.adTimer = null;
    }
  }
}
