import { Component, computed, HostListener, inject, input, output, signal } from '@angular/core';
import { DecisionSessionService } from '../core/services/decision-session.service';

export interface LanguageOption {
  code: string;
  label: string;
}

@Component({
  selector: 'app-settings-modal',
  standalone: true,
  templateUrl: './settings-modal.component.html',
})
export class SettingsModalComponent {
  readonly session = inject(DecisionSessionService);

  readonly isOpen = input.required<boolean>();
  readonly currentLanguage = input<string>('en');
  readonly languages = input<LanguageOption[]>([
    { code: 'en', label: 'English' },
    { code: 'pt', label: 'Português' },
    { code: 'es', label: 'Español' },
    { code: 'fr', label: 'Français' },
    { code: 'de', label: 'Deutsch' },
    { code: 'it', label: 'Italiano' },
    { code: 'ja', label: '日本語' },
    { code: 'ko', label: '한국어' },
    { code: 'zh', label: '中文' },
  ]);

  readonly closeModal = output<void>();
  readonly languageChange = output<string>();

  readonly languageListOpen = signal(false);

  readonly selectedLanguageLabel = computed(() => {
    const current = this.currentLanguage();
    return this.languages().find((l) => l.code === current)?.label ?? current.toUpperCase();
  });

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.languageListOpen()) {
      this.languageListOpen.set(false);
      return;
    }

    if (this.isOpen()) {
      this.closeModal.emit();
    }
  }

  toggleLanguageList(): void {
    this.languageListOpen.update((v) => !v);
  }

  selectLanguage(code: string): void {
    this.languageChange.emit(code);
    this.languageListOpen.set(false);
  }

  handleClose(): void {
    this.languageListOpen.set(false);
    this.closeModal.emit();
  }

  handleLogout(): void {
    this.languageListOpen.set(false);
    this.closeModal.emit();
    this.session.logout();
  }
}
