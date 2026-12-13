import { Component, effect, HostListener, input, output, signal } from '@angular/core';

export type InterludeStage =
  | 'introduction'
  | 'exploration'
  | 'development'
  | 'comparison'
  | 'conclusion'
  | 'continuation';

interface StageChapter {
  roman: string;
  label: string;
  subtitle: string;
  description: string;
}

const CHAPTERS: Record<InterludeStage, StageChapter> = {
  introduction: {
    roman: 'INTRODUCTION',
    label: 'THE COUNCIL',
    subtitle: 'Sixteen perspectives on your dilemma',
    description:
      'State your dilemma in Triage, swipe cards with ← / → across Explore, Develop, and Compare, read the Verdict, and continue in a private dialogue.',
  },
  exploration: {
    roman: 'CHAPTER I',
    label: 'EXPLORE',
    subtitle: 'Divergent perspectives',
    description:
      'The council proposes open paths and unconventional angles. Filter what resonates with your dilemma.',
  },
  development: {
    roman: 'CHAPTER II',
    label: 'DEVELOP',
    subtitle: 'Tactical feasibility',
    description:
      'Examining practical execution, concrete steps, and hidden risks behind the paths you kept.',
  },
  comparison: {
    roman: 'CHAPTER III',
    label: 'COMPARE',
    subtitle: 'Trade-offs & stakes',
    description:
      'Direct confrontation of the finalists—weighing the costs, gains, and sacrifices of each scenario.',
  },
  conclusion: {
    roman: 'CHAPTER IV',
    label: 'VERDICT',
    subtitle: "The council's final counsel",
    description: 'Definitive recommendations delivered by the surviving perspectives.',
  },
  continuation: {
    roman: 'EPILOGUE',
    label: 'PRIVATE AUDIENCE',
    subtitle: 'One-on-one dialogue',
    description: 'Continue the discussion directly with the perspective you chose to follow.',
  },
};

@Component({
  selector: 'app-stage-interlude',
  standalone: true,
  styles: [`
    @keyframes interludeContentIn {
      0% { opacity: 0; transform: translateY(14px); }
      15% { opacity: 0; transform: translateY(14px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes interludeBackdropOut {
      from { opacity: 1; }
      to { opacity: 0; }
    }
    @keyframes interludeContentOut {
      from { opacity: 1; transform: translateY(0); }
      to { opacity: 0; transform: translateY(-8px); }
    }
    .interlude-content-enter {
      animation: interludeContentIn 1.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .interlude-backdrop-leave {
      animation: interludeBackdropOut 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .interlude-content-leave {
      animation: interludeContentOut 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
  `],
  templateUrl: './stage-interlude.component.html',
})
export class StageInterludeComponent {
  readonly stage = input.required<InterludeStage>();
  readonly leavingStarted = output<void>();
  readonly dismissed = output<void>();
  readonly leaving = signal(false);

  private dismissTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      this.stage();
      this.leaving.set(false);
      if (this.dismissTimer !== null) {
        clearTimeout(this.dismissTimer);
        this.dismissTimer = null;
      }
    });
  }

  chapter(): StageChapter {
    return CHAPTERS[this.stage()];
  }

  @HostListener('window:keydown.enter', ['$event'])
  @HostListener('window:keydown.space', ['$event'])
  proceed(event?: Event): void {
    const keyEvent = event as KeyboardEvent | undefined;
    if (keyEvent?.repeat) {
      return;
    }
    if (this.leaving()) {
      return;
    }
    keyEvent?.preventDefault();
    keyEvent?.stopImmediatePropagation();
    this.leaving.set(true);
    this.leavingStarted.emit();
    this.dismissTimer = setTimeout(() => {
      this.dismissTimer = null;
      this.dismissed.emit();
    }, 400);
  }
}
