import { Component, computed, inject, output } from '@angular/core';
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
  },
})
export class HomeSalonComponent {
  readonly session = inject(DecisionSessionService);
  readonly newMeeting = output<void>();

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
}
