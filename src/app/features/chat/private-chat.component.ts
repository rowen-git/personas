import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { DecisionSessionService } from '../../core/services/decision-session.service';

@Component({
  selector: 'app-private-chat',
  standalone: true,
  templateUrl: './private-chat.component.html',
  styles: [
    `
      @keyframes typingPulse {
        0%, 60%, 100% {
          opacity: 0.28;
          transform: translateY(0);
        }
        30% {
          opacity: 1;
          transform: translateY(-3px);
        }
      }

      .typing-dot {
        animation: typingPulse 1.2s ease-in-out infinite;
      }
    `,
  ],
})
export class PrivateChatComponent {
  readonly session = inject(DecisionSessionService);
  private readonly destroyRef = inject(DestroyRef);

  readonly outOfGems = output<void>();
  readonly messagesContainer = viewChild<ElementRef<HTMLDivElement>>('messagesContainer');

  readonly draftChat = signal('');
  readonly chatMaxLength = 280;
  readonly isTyping = signal(false);

  private readonly hiddenMessageIds = signal<ReadonlySet<string>>(new Set());

  readonly visibleMessages = computed(() => {
    const hidden = this.hiddenMessageIds();
    if (hidden.size === 0) {
      return this.session.messages();
    }
    return this.session.messages().filter((msg) => !hidden.has(msg.id));
  });

  private hasInitialScroll = false;
  private typingTimeoutId: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.typingTimeoutId !== null) {
        clearTimeout(this.typingTimeoutId);
      }
    });

    effect((onCleanup) => {
      const container = this.messagesContainer()?.nativeElement;
      if (!container) return;

      let previousHeight = container.clientHeight;

      const observer = new ResizeObserver(() => {
        const currentHeight = container.clientHeight;
        if (previousHeight > 0 && currentHeight < previousHeight) {
          container.scrollTop += previousHeight - currentHeight;
        }
        previousHeight = currentHeight;
      });

      observer.observe(container);
      onCleanup(() => observer.disconnect());
    });

    effect(() => {
      const messages = this.visibleMessages();
      const typing = this.isTyping();
      const container = this.messagesContainer()?.nativeElement;
      if (!container || (messages.length === 0 && !typing)) return;

      const behavior: ScrollBehavior = this.hasInitialScroll ? 'smooth' : 'auto';
      this.hasInitialScroll = true;

      requestAnimationFrame(() => {
        container.scrollTo({
          top: container.scrollHeight,
          behavior,
        });
      });
    });
  }

  onChatInput(value: string): void {
    this.draftChat.set(value.slice(0, this.chatMaxLength));
  }

  onTextareaInput(textarea: HTMLTextAreaElement): void {
    this.onChatInput(textarea.value);
    this.resizeTextarea(textarea);
  }

  onTextareaKeydown(event: KeyboardEvent, textarea: HTMLTextAreaElement): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.onSubmitChat(textarea);
    }
  }

  onSubmitChat(textarea: HTMLTextAreaElement): void {
    if (!this.draftChat().trim() || this.isTyping()) {
      return;
    }

    this.submitChat();
    if (!this.draftChat()) {
      textarea.style.height = 'auto';
    }
  }

  submitChat(): void {
    const text = this.draftChat().trim();
    if (!text || this.isTyping()) return;

    const previousCount = this.session.messages().length;
    const result = this.session.sendMessage(text);

    if (result.ok) {
      this.draftChat.set('');

      const newPersonaMessages = this.session
        .messages()
        .slice(previousCount)
        .filter((msg) => msg.sender === 'persona');

      if (newPersonaMessages.length > 0) {
        const newIds = newPersonaMessages.map((msg) => msg.id);
        this.hiddenMessageIds.update((current) => {
          const next = new Set(current);
          newIds.forEach((id) => next.add(id));
          return next;
        });

        this.isTyping.set(true);

        const totalChars = newPersonaMessages.reduce((sum, msg) => sum + msg.text.length, 0);
        const delayMs = Math.min(Math.max(1000, totalChars * 18), 2600);

        if (this.typingTimeoutId !== null) {
          clearTimeout(this.typingTimeoutId);
        }

        this.typingTimeoutId = setTimeout(() => {
          this.hiddenMessageIds.update((current) => {
            const next = new Set(current);
            newIds.forEach((id) => next.delete(id));
            return next;
          });
          this.isTyping.set(false);
          this.typingTimeoutId = null;
        }, delayMs);
      }

      return;
    }

    if (result.reason === 'no_gems') {
      this.outOfGems.emit();
    }
  }

  private resizeTextarea(textarea: HTMLTextAreaElement): void {
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 128)}px`;
  }
}
