import { Component, inject, signal } from '@angular/core';
import { DecisionSessionService } from '../../core/services/decision-session.service';

@Component({
  selector: 'app-verdict-list',
  standalone: true,
  styles: [`
    @keyframes reasoningReveal {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .reasoning-reveal {
      animation: reasoningReveal 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
  `],
  templateUrl: './verdict-list.component.html',
})
export class VerdictListComponent {
  readonly session = inject(DecisionSessionService);

  readonly expandedReasoningIds = signal<Set<string>>(new Set());
  readonly highlightedConclusionId = signal<string | null>(null);


  toggleReasoning(id: string): void {
    this.highlightedConclusionId.set(id);
    this.expandedReasoningIds.update((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  selectVerdictCard(id: string): void {
    this.highlightedConclusionId.set(id);
  }
}
