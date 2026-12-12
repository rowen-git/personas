import { Component, inject, input, signal } from '@angular/core';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { DecisionSessionService } from '../../core/services/decision-session.service';

@Component({
  selector: 'app-auth-screen',
  standalone: true,
  imports: [TranslocoDirective],
  templateUrl: './auth-screen.component.html',
})
export class AuthScreenComponent {
  readonly session = inject(DecisionSessionService);
  private readonly transloco = inject(TranslocoService);
  readonly appTitle = input.required<string>();

  readonly loginEmail = signal('');
  readonly loginPassword = signal('');
  readonly showPassword = signal(false);
  readonly authMode = signal<'login' | 'register'>('login');
  readonly authNotice = signal('');

  togglePasswordVisibility(): void {
    this.showPassword.update((v) => !v);
  }

  toggleAuthMode(): void {
    this.authNotice.set('');
    this.authMode.update((m) => (m === 'login' ? 'register' : 'login'));
  }

  triggerForgotPassword(): void {
    const email = this.loginEmail().trim();
    if (!email) {
      this.authNotice.set(this.transloco.translate('auth.missingEmailNotice'));
      return;
    }
    this.authNotice.set(this.transloco.translate('auth.resetSentNotice', { email }));
  }

  submitLogin(): void {
    if (!this.loginEmail().trim() || !this.loginPassword().trim()) return;
    this.authNotice.set('');
    this.session.login('', this.loginEmail());
  }

  submitGoogleLogin(): void {
    this.authNotice.set('');
    this.session.login('Google Member', 'member@gmail.com');
  }
}
