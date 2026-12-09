import { Component, effect, HostListener, input, output, signal } from '@angular/core';

export type InterludeStage = 'exploration' | 'development' | 'comparison' | 'conclusion' | 'continuation';

interface StageChapter {
  roman: string;
  label: string;
  subtitle: string;
  description: string;
}

const CHAPTERS: Record<InterludeStage, StageChapter> = {
  exploration: {
    roman: 'CHAPTER I',
    label: 'EXPLORE',
    subtitle: 'Divergent perspectives',
    description: 'The council proposes open paths and unconventional angles. Filter what resonates with your dilemma.',
  },
  development: {
    roman: 'CHAPTER II',
    label: 'DEVELOP',
    subtitle: 'Tactical feasibility',
    description: 'Examining practical execution, concrete steps, and hidden risks behind the paths you kept.',
  },
  comparison: {
    roman: 'CHAPTER III',
    label: 'COMPARE',
    subtitle: 'Trade-offs & stakes',
    description: 'Direct confrontation of the finalists—weighing the costs, gains, and sacrifices of each scenario.',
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
      to { opacity: 0; transform: translateY(-10px); }
    }
    .interlude-content-enter {
      animation: interludeContentIn 2s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .interlude-backdrop-leave {
      animation: interludeBackdropOut 1.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .interlude-content-leave {
      animation: interludeContentOut 1.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
  `],
  templateUrl: './stage-interlude.component.html',
})
export class StageInterludeComponent {
  readonly stage = input.required<InterludeStage>();
  readonly leavingStarted = output<void>();
  readonly dismissed = output<void>();
  readonly leaving = signal(false);

  constructor() {
    effect(() => {
      this.stage();
      this.leaving.set(false);
    });
  }

  chapter(): StageChapter {
    return CHAPTERS[this.stage()];
  }

  @HostListener('window:keydown.enter')
  @HostListener('window:keydown.space')
  proceed(): void {
    if (this.leaving()) {
      return;
    }
    this.leaving.set(true);
    this.leavingStarted.emit();
    setTimeout(() => this.dismissed.emit(), 1800);
  }
}
