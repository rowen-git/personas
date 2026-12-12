import { Component, computed, inject, input, output } from '@angular/core';
import { SessionStage } from '../core/models/decision.models';
import { DecisionSessionService } from '../core/services/decision-session.service';

@Component({
  selector: 'app-header',
  standalone: true,
  templateUrl: './app-header.component.html',
})
export class AppHeaderComponent {
  readonly session = inject(DecisionSessionService);
  readonly appTitle = input.required<string>();
  readonly openGems = output<void>();
  readonly openSettings = output<void>();
  readonly resetSession = output<void>();
  readonly nextTriage = output<void>();

  readonly triageMaxLength = 1000;

  readonly stages: { id: SessionStage; label: string }[] = [
    { id: 'exploration', label: 'EXPLORE' },
    { id: 'development', label: 'DEVELOP' },
    { id: 'comparison', label: 'COMPARE' },
    { id: 'conclusion', label: 'VERDICT' },
  ];

  readonly currentStageIndex = computed(() =>
    this.stages.findIndex((s) => s.id === this.session.stage())
  );

  readonly showGems = computed(() => {
    const stage = this.session.stage();
    return (
      stage !== 'triage' &&
      stage !== 'exploration' &&
      stage !== 'development' &&
      stage !== 'comparison' &&
      stage !== 'index'
    );
  });

  readonly showProgress = computed(() => {
    const stage = this.session.stage();
    return stage !== 'home' && stage !== 'index' && stage !== 'triage';
  });

  readonly canAdvanceTriage = computed(
    () => this.session.draftDilemma().trim().length > 0
  );
}
