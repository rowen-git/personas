import { Component, inject } from '@angular/core';
import { DecisionSessionService } from '../../core/services/decision-session.service';

@Component({
  selector: 'app-triage-screen',
  standalone: true,
  templateUrl: './triage-screen.component.html',
})
export class TriageScreenComponent {
  readonly session = inject(DecisionSessionService);
  readonly maxLength = 1000;
}
