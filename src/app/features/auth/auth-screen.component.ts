import { Component, inject, input, signal } from '@angular/core';
import { DecisionSessionService } from '../../core/services/decision-session.service';

@Component({
  selector: 'app-auth-screen',
  standalone: true,
  templateUrl: './auth-screen.component.html',
})
export class AuthScreenComponent {
  readonly session = inject(DecisionSessionService);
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
      this.authNotice.set('Enter your email address above to receive a reset link.');
      return;
    }
    this.authNotice.set(`Password reset instructions sent to ${email}.`);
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
