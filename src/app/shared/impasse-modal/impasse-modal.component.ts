import { Component, inject, output } from '@angular/core';
import { DecisionSessionService } from '../../core/services/decision-session.service';

@Component({
  selector: 'app-impasse-modal',
  standalone: true,
  templateUrl: './impasse-modal.component.html',
})
export class ImpasseModalComponent {
  readonly session = inject(DecisionSessionService);
  readonly refineDilemma = output<void>();
  readonly undoDiscard = output<void>();
}
