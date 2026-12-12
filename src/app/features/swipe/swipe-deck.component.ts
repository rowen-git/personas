import { Component, computed, HostListener, inject, OnDestroy, signal } from '@angular/core';
import { DecisionSessionService } from '../../core/services/decision-session.service';

@Component({
  selector: 'app-swipe-deck',
  standalone: true,
  templateUrl: './swipe-deck.component.html',
})
export class SwipeDeckComponent implements OnDestroy {
  readonly session = inject(DecisionSessionService);

  readonly nextCard = computed(() => this.session.activeDeck()[1] ?? null);

  readonly swipeTotalCount = computed(
    () => this.session.stageHistory().length + this.session.activeDeck().length
  );

  readonly swipeCurrentIndex = computed(() => {
    const total = this.swipeTotalCount();
    if (total === 0) return 0;
    return Math.min(this.session.stageHistory().length + 1, total);
  });

  readonly swipeProgressPercent = computed(() => {
    const total = this.swipeTotalCount();
    if (total === 0) return 0;
    return Math.round((this.session.stageHistory().length / total) * 100);
  });

  readonly swipeProgressVerb = computed(() => {
    const stage = this.session.stage();
    if (stage === 'development') return 'DEVELOPED';
    if (stage === 'comparison') return 'COMPARED';
    return 'EXPLORED';
  });

  readonly isDragging = signal(false);
  private dragStartX = 0;
  readonly dragOffsetX = signal(0);
  private keyboardSwipeTimeout: ReturnType<typeof setTimeout> | null = null;

  readonly swipeIndicator = computed<'left' | 'right' | null>(() => {
    const x = this.dragOffsetX();
    if (x > 48) return 'right';
    if (x < -48) return 'left';
    return null;
  });

  readonly cardTransform = computed(() => {
    const x = this.dragOffsetX();
    const rotate = x * 0.04;
    return `translate3d(${x}px, 0, 0) rotate(${rotate}deg)`;
  });

  readonly backCardTransform = computed(() => {
    const progress = Math.min(Math.abs(this.dragOffsetX()) / 140, 1);
    const scale = 0.96 + progress * 0.04;
    return `scale(${scale})`;
  });

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }

    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return;
    }

    if (!this.session.currentCard()) {
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.animateKeyboardSwipe('left');
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.animateKeyboardSwipe('right');
    }
  }

  private animateKeyboardSwipe(direction: 'left' | 'right'): void {
    this.clearKeyboardSwipeTimeout();
    this.isDragging.set(false);
    this.dragOffsetX.set(direction === 'right' ? 110 : -110);

    this.keyboardSwipeTimeout = setTimeout(() => {
      this.keyboardSwipeTimeout = null;
      this.dragOffsetX.set(0);
      this.session.swipe(direction);
    }, 180);
  }

  private clearKeyboardSwipeTimeout(): void {
    if (this.keyboardSwipeTimeout !== null) {
      clearTimeout(this.keyboardSwipeTimeout);
      this.keyboardSwipeTimeout = null;
    }
  }

  formatTwoDigits(value: number): string {
    return String(value).padStart(2, '0');
  }

  onPointerDown(event: PointerEvent): void {
    this.clearKeyboardSwipeTimeout();
    const target = event.currentTarget as HTMLElement | null;
    target?.setPointerCapture(event.pointerId);
    this.isDragging.set(true);
    this.dragStartX = event.clientX;
    this.dragOffsetX.set(0);
  }

  onPointerMove(event: PointerEvent): void {
    if (!this.isDragging()) return;
    this.dragOffsetX.set(event.clientX - this.dragStartX);
  }

  onPointerUp(event?: PointerEvent): void {
    if (!this.isDragging()) return;
    if (event) {
      const target = event.currentTarget as HTMLElement | null;
      if (target?.hasPointerCapture(event.pointerId)) {
        target.releasePointerCapture(event.pointerId);
      }
    }

    const x = this.dragOffsetX();
    this.isDragging.set(false);
    this.dragOffsetX.set(0);

    if (x > 90) {
      this.session.swipe('right');
    } else if (x < -90) {
      this.session.swipe('left');
    }
  }

  triggerSwipe(direction: 'left' | 'right'): void {
    this.clearKeyboardSwipeTimeout();
    this.isDragging.set(false);
    this.dragOffsetX.set(0);
    this.session.swipe(direction);
  }

  ngOnDestroy(): void {
    this.clearKeyboardSwipeTimeout();
  }
}
