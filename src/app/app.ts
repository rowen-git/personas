import { Component, computed, effect, inject, signal } from '@angular/core';
import { DecisionSessionService } from './core/services/decision-session.service';
import { AuthScreenComponent } from './features/auth/auth-screen.component';
import { PrivateChatComponent } from './features/chat/private-chat.component';
import { CouncilIndexComponent } from './features/index/council-index.component';
import { HomeSalonComponent } from './features/salon/home-salon.component';
import { SwipeDeckComponent } from './features/swipe/swipe-deck.component';
import { TriageScreenComponent } from './features/triage/triage-screen.component';
import { VerdictListComponent } from './features/verdict/verdict-list.component';
import { AppHeaderComponent } from './shared/app-header.component';
import { GemModalComponent } from './shared/gem-modal.component';
import { ImpasseModalComponent } from './shared/impasse-modal.component';
import { SettingsModalComponent } from './shared/settings-modal.component';
import { InterludeStage, StageInterludeComponent } from './shared/stage-interlude/stage-interlude.component';

const INTERLUDE_STAGES: InterludeStage[] = [
  'exploration',
  'development',
  'comparison',
  'conclusion',
  'continuation',
];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    AuthScreenComponent,
    AppHeaderComponent,
    HomeSalonComponent,
    CouncilIndexComponent,
    TriageScreenComponent,
    SwipeDeckComponent,
    VerdictListComponent,
    PrivateChatComponent,
    ImpasseModalComponent,
    GemModalComponent,
    SettingsModalComponent,
    StageInterludeComponent,
  ],
  templateUrl: './app.html',
})
export class App {
  readonly session = inject(DecisionSessionService);
  readonly title = signal('Personas');

  readonly draftDilemma = signal(this.session.dilemma());
  readonly gemModalOpen = signal(false);
  readonly gemNotice = signal('');
  readonly settingsOpen = signal(false);
  readonly currentLanguage = signal<string>('en');
  readonly interludeLeaving = signal(false);

  private readonly dismissedInterludeStage = signal<string | null>(null);

  readonly activeInterlude = computed<InterludeStage | null>(() => {
    const current = this.session.stage();
    if (!INTERLUDE_STAGES.includes(current as InterludeStage)) {
      return null;
    }

    const dismissed = this.dismissedInterludeStage();
    if (dismissed === current) {
      return null;
    }

    if (current === 'conclusion' && dismissed === 'continuation') {
      return null;
    }

    return current as InterludeStage;
  });

  constructor() {
    effect(() => {
      if (
        this.session.stage() === 'conclusion' &&
        this.dismissedInterludeStage() === 'continuation'
      ) {
        this.interludeLeaving.set(false);
        this.dismissedInterludeStage.set('conclusion');
      }
    });
  }

  onInterludeLeaving(): void {
    this.interludeLeaving.set(true);
  }

  dismissInterlude(): void {
    this.interludeLeaving.set(false);
    this.dismissedInterludeStage.set(this.session.stage());
  }

  openNewMeeting(): void {
    this.interludeLeaving.set(false);
    this.dismissedInterludeStage.set(null);
    this.draftDilemma.set('');
    this.session.startNewMeeting();
  }

  handleResetToCrossroads(): void {
    const savedPrompt = this.session.dilemma();
    this.interludeLeaving.set(false);
    this.dismissedInterludeStage.set(null);
    this.session.resetToCrossroads();
    this.draftDilemma.set(savedPrompt);
  }

  refineDilemmaFromImpasse(): void {
    this.session.allDiscarded.set(false);
    this.handleResetToCrossroads();
  }

  undoFromImpasse(): void {
    this.session.allDiscarded.set(false);
    this.session.undoLastSwipe();
  }

  openGemModal(notice = ''): void {
    this.gemNotice.set(notice);
    this.gemModalOpen.set(true);
  }

  closeGemModal(): void {
    this.gemModalOpen.set(false);
    this.gemNotice.set('');
  }

  openSettingsModal(): void {
    this.settingsOpen.set(true);
  }

  closeSettingsModal(): void {
    this.settingsOpen.set(false);
  }

  onLanguageChange(lang: string): void {
    this.currentLanguage.set(lang);
  }
}
