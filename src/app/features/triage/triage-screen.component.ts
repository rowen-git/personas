import { Component, inject, model } from '@angular/core';
import { DecisionSessionService } from '../../core/services/decision-session.service';

@Component({
  selector: 'app-triage-screen',
  standalone: true,
  templateUrl: './triage-screen.component.html',
})
export class TriageScreenComponent {
  readonly session = inject(DecisionSessionService);
  readonly draftDilemma = model<string>('');

  submit(): void {
    if (!this.draftDilemma().trim()) return;
    this.session.startTriage(this.draftDilemma());
  }
}
