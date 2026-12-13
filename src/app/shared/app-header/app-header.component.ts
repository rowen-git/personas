import { Component, computed, inject, input, output } from '@angular/core';
import { SessionStage } from '../../core/models/decision.models';
import { DecisionSessionService } from '../../core/services/decision-session.service';

@Component({
  selector: 'app-header',
  standalone: true,
  templateUrl: './app-header.component.html',
  host: {
    '(window:keydown.escape)': 'onEscapeKey($event)',
  },
})
export class AppHeaderComponent {
  readonly session = inject(DecisionSessionService);
  readonly appTitle = input.required<string>();
  readonly showProfileSave = input<boolean>(false);
  readonly openGems = output<void>();
  readonly openSettings = output<void>();
  readonly leaveSession = output<void>();
  readonly saveProfile = output<void>();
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
      stage !== 'interlude' &&
      stage !== 'triage' &&
      stage !== 'exploration' &&
      stage !== 'development' &&
      stage !== 'comparison' &&
      stage !== 'index' &&
      stage !== 'profile'
    );
  });

  readonly showProgress = computed(() => {
    const stage = this.session.stage();
    return (
      stage !== 'home' &&
      stage !== 'interlude' &&
      stage !== 'index' &&
      stage !== 'profile' &&
      stage !== 'triage'
    );
  });

  readonly canAdvanceTriage = computed(
    () => this.session.draftDilemma().trim().length > 0
  );

  readonly profileAvatarUrl = computed<string | null>(
    () => this.session.currentUser()?.avatarUrl ?? null
  );

  readonly profileInitials = computed<string>(() => {
    const user = this.session.currentUser();
    const source = (user?.name || user?.email || 'P').trim();
    const parts = source.split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return source.slice(0, 2).toUpperCase();
  });

  onLogout(): void {
    this.leaveSession.emit();
    this.session.logout();
  }

  onSaveProfile(): void {
    this.saveProfile.emit();
  }

  onEscapeKey(event: Event): void {
    if (document.querySelector('[role="dialog"], dialog[open]')) {
      return;
    }

    if (this.session.stage() === 'home') {
      return;
    }

    event.preventDefault();
    this.session.goHome();
  }
}
