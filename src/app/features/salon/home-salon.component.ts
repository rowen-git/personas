import { Component, ElementRef, computed, inject, output, viewChild } from '@angular/core';
import { SavedConversation } from '../../core/models/decision.models';
import { DecisionSessionService } from '../../core/services/decision-session.service';

interface ConversationListItem {
  conversation: SavedConversation;
  lastMessage: string;
  shortDate: string;
}

@Component({
  selector: 'app-home-salon',
  standalone: true,
  templateUrl: './home-salon.component.html',
  host: {
    class: 'flex h-full min-h-0 flex-1 flex-col',
    '(window:keydown)': 'onKeyDown($event)',
  },
})
export class HomeSalonComponent {
  readonly session = inject(DecisionSessionService);
  readonly newMeeting = output<void>();

  private readonly salonHero = viewChild<ElementRef<HTMLElement>>('salonHero');
  private readonly salonDirectory = viewChild<ElementRef<HTMLElement>>('salonDirectory');

  readonly conversations = computed<ConversationListItem[]>(() =>
    this.session.history().map((conversation) => {
      const last = conversation.messages[conversation.messages.length - 1];
      const lastMessage = !last
        ? conversation.dilemma
        : last.sender === 'user'
          ? `You: ${last.text}`
          : last.text;

      const [datePart] = conversation.updatedAt.split(',');

      return {
        conversation,
        lastMessage,
        shortDate: datePart?.trim() || conversation.updatedAt,
      };
    }),
  );

  scrollToDirectory(): void {
    this.salonDirectory()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  scrollToHero(): void {
    this.salonHero()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.repeat) {
      return;
    }

    if (this.session.stage() !== 'home') {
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

    if (document.querySelector('[role="dialog"], dialog[open]')) {
      return;
    }

    if (event.key === 'Enter') {
      if (target?.tagName === 'BUTTON' || target?.tagName === 'A') {
        return;
      }
      event.preventDefault();
      this.newMeeting.emit();
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.scrollToDirectory();
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.scrollToHero();
    }
  }
}
