import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { ALL_16_PERSONAS } from '../../core/data/personas.data';
import { DecisionSessionService } from '../../core/services/decision-session.service';

export type ContextCategoryId = 'personal_info';

export interface ContextFieldDef {
  key: string;
  label: string;
  placeholder: string;
  type: 'text' | 'date';
}

export interface ContextCategoryItem {
  id: ContextCategoryId;
  title: string;
  fields: ContextFieldDef[];
}

const CONTEXT_CATEGORIES: ContextCategoryItem[] = [
  {
    id: 'personal_info',
    title: 'Personal information',
    fields: [
      { key: 'birthDate', label: 'BirthDate', placeholder: 'YYYY-MM-DD', type: 'date' },
      { key: 'gender', label: 'Gender', placeholder: 'e.g. Male, Female, Non-binary', type: 'text' },
      { key: 'profession', label: 'Profession', placeholder: 'e.g. Product Designer', type: 'text' },
      { key: 'education', label: 'Education', placeholder: 'e.g. B.Sc. in Design', type: 'text' },
      { key: 'civilStatus', label: 'Civil Status', placeholder: 'e.g. Single, Married, Partnered', type: 'text' },
      { key: 'location', label: 'Location', placeholder: 'e.g. United States · New York', type: 'text' },
      { key: 'salaryRange', label: 'Salary Range', placeholder: 'e.g. $60k – $90k', type: 'text' },
      { key: 'religion', label: 'Religion', placeholder: 'e.g. Catholic, Agnostic, Buddhist', type: 'text' },
      { key: 'politicalAlignment', label: 'Political Alignment', placeholder: 'e.g. Center, Left, Right, Apolitical', type: 'text' },
    ],
  },
];

@Component({
  selector: 'app-profile-screen',
  standalone: true,
  templateUrl: './profile-screen.component.html',
  host: {
    class: 'flex h-full min-h-0 flex-1 flex-col',
  },
})
export class ProfileScreenComponent {
  readonly session = inject(DecisionSessionService);
  readonly startMbtiTest = output<void>();
  readonly leaveSession = output<void>();
  readonly editingPersonalInfoChange = output<boolean>();
  readonly saveTrigger = input<number>(0);

  private lastHandledSaveTrigger = 0;

  readonly categories = CONTEXT_CATEGORIES;
  readonly activeCategoryId = signal<ContextCategoryId | null>(null);
  readonly contextValues = signal<Record<ContextCategoryId, Record<string, string>>>({
    personal_info: {},
  });

  readonly draftValues = signal<Record<string, string>>({});

  constructor() {
    effect(
      () => {
        const trigger = this.saveTrigger();
        if (trigger > 0 && trigger !== this.lastHandledSaveTrigger) {
          this.lastHandledSaveTrigger = trigger;
          this.saveCategoryEditor();
        }
      },
      { allowSignalWrites: true }
    );
  }

  readonly activeCategory = computed(() => {
    const id = this.activeCategoryId();
    if (!id) return null;
    return this.categories.find((c) => c.id === id) ?? null;
  });

  readonly calculatedDraftAge = computed<number | null>(() =>
    this.calculateAgeFromIsoDate(this.draftValues()['birthDate'])
  );

  readonly userInitials = computed(() => {
    const name = this.session.currentUser()?.name?.trim() || 'P';
    const parts = name.split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  });

  readonly userPersona = computed(() => {
    const mbti = this.session.currentUser()?.mbti;
    if (!mbti) return null;
    return ALL_16_PERSONAS.find((p) => p.mbti === mbti) ?? null;
  });

  readonly ownArchetypeLine = computed(() =>
    this.userPersona() ? 'Your archetype is set.' : ''
  );

  readonly totalVerdicts = computed(() => this.session.counselorChoices().length);

  calculateAgeFromIsoDate(rawDate?: string): number | null {
    if (!rawDate) return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(rawDate.trim());
    if (!match) return null;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const birth = new Date(year, month - 1, day);

    if (
      birth.getFullYear() !== year ||
      birth.getMonth() !== month - 1 ||
      birth.getDate() !== day
    ) {
      return null;
    }

    const today = new Date();
    let age = today.getFullYear() - year;
    const hasHadBirthdayThisYear =
      today.getMonth() > month - 1 ||
      (today.getMonth() === month - 1 && today.getDate() >= day);

    if (!hasHadBirthdayThisYear) {
      age -= 1;
    }

    return age >= 0 ? age : null;
  }

  isCategoryCompleted(id: ContextCategoryId): boolean {
    return Object.values(this.contextValues()[id] ?? {}).some(
      (v) => v.trim().length > 0
    );
  }

  openCategoryEditor(category: ContextCategoryItem): void {
    this.activeCategoryId.set(category.id);
    this.draftValues.set({ ...(this.contextValues()[category.id] ?? {}) });
    this.editingPersonalInfoChange.emit(true);
  }

  closeCategoryEditor(): void {
    this.activeCategoryId.set(null);
    this.draftValues.set({});
    this.editingPersonalInfoChange.emit(false);
  }

  updateFieldDraft(key: string, value: string): void {
    this.draftValues.update((prev) => ({ ...prev, [key]: value }));
  }

  saveCategoryEditor(): void {
    const id = this.activeCategoryId();
    if (!id) return;

    const cleaned: Record<string, string> = {};
    for (const [k, v] of Object.entries(this.draftValues())) {
      const trimmed = v.trim();
      if (trimmed.length > 0) {
        cleaned[k] = trimmed;
      }
    }

    this.contextValues.update((prev) => ({
      ...prev,
      [id]: cleaned,
    }));
    this.closeCategoryEditor();
  }

  onAvatarSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.session.setUserAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
    input.value = '';
  }
}
