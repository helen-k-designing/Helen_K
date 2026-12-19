import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { HttpAuthService } from '../../../core/auth/http-auth.service';

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (authModalMode(); as mode) {
      <div
        class="auth-backdrop"
        (click)="closeModal()"
        (keydown.escape)="closeModal()">
        <div class="auth-card" (click)="$event.stopPropagation()">
          <button
            type="button"
            class="auth-close"
            aria-label="Закрити вікно"
            [disabled]="isSubmitting()"
            (click)="closeModal()">
            ✕
          </button>

          <div class="auth-tabs">
            <button
              type="button"
              class="auth-tab"
              [class.active]="mode === 'login'"
              [disabled]="isSubmitting()"
              (click)="switchMode('login')">
              Вхід
            </button>
            <button
              type="button"
              class="auth-tab"
              [class.active]="mode === 'register'"
              [disabled]="isSubmitting()"
              (click)="switchMode('register')">
              Реєстрація
            </button>
          </div>

          <form class="auth-form" (ngSubmit)="submit(mode)">
            @if (mode === 'register') {
              <label class="auth-label">
                Ім’я
                <input
                  type="text"
                  class="auth-input"
                  name="name"
                  placeholder="Як до вас звертатися?"
                  [ngModel]="name()"
                  (ngModelChange)="name.set($event)"
                  [disabled]="isSubmitting()"
                  required />
              </label>
            }

            <label class="auth-label">
              Email
              <input
                type="email"
                class="auth-input"
                name="email"
                placeholder="name@example.com"
                [ngModel]="email()"
                (ngModelChange)="email.set($event)"
                [disabled]="isSubmitting()"
                required />
            </label>

            <label class="auth-label">
              Пароль
              <div class="auth-password-wrap">
                <input
                  [type]="showPassword() ? 'text' : 'password'"
                  class="auth-input auth-input--password"
                  name="password"
                  placeholder="Введіть пароль"
                  [ngModel]="password()"
                  (ngModelChange)="password.set($event)"
                  [disabled]="isSubmitting()"
                  required />
                <button
                  type="button"
                  class="auth-eye-btn"
                  [attr.aria-label]="showPassword() ? 'Сховати пароль' : 'Показати пароль'"
                  [attr.aria-pressed]="showPassword()"
                  (click)="showPassword.set(!showPassword())">
                  @if (showPassword()) {
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  } @else {
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  }
                </button>
              </div>
            </label>

            @if (mode === 'register') {
              <label class="auth-label">
                Повторіть пароль
                <div class="auth-password-wrap">
                  <input
                    [type]="showConfirmPassword() ? 'text' : 'password'"
                    class="auth-input auth-input--password"
                    name="confirmPassword"
                    placeholder="Введіть пароль ще раз"
                    [ngModel]="confirmPassword()"
                    (ngModelChange)="confirmPassword.set($event)"
                    [disabled]="isSubmitting()"
                    required />
                  <button
                    type="button"
                    class="auth-eye-btn"
                    [attr.aria-label]="showConfirmPassword() ? 'Сховати повторений пароль' : 'Показати повторений пароль'"
                    [attr.aria-pressed]="showConfirmPassword()"
                    (click)="showConfirmPassword.set(!showConfirmPassword())">
                    @if (showConfirmPassword()) {
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    } @else {
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    }
                  </button>
                </div>
              </label>
            }

            @if (errorMessage()) {
              <p class="auth-error" role="alert">{{ errorMessage() }}</p>
            }

            <button type="submit" class="auth-submit" [disabled]="isSubmitting()">
              @if (isSubmitting()) {
                {{ mode === 'login' ? 'Вхід...' : 'Створення...' }}
              } @else {
                {{ mode === 'login' ? 'Увійти' : 'Створити акаунт' }}
              }
            </button>
          </form>
        </div>
      </div>
    }
  `,
  styles: [`
    .auth-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(12, 5, 24, 0.88);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.25rem;
      z-index: 1100;
    }

    .auth-card {
      position: relative;
      width: 100%;
      max-width: 420px;
      background: #23133d;
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 24px;
      padding: 2rem;
      color: #ffffff;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
    }

    .auth-close {
      position: absolute;
      top: 1.15rem;
      right: 1.15rem;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: none;
      background: rgba(255, 255, 255, 0.08);
      color: #ffffff;
      cursor: pointer;
      outline: none !important;
    }

    .auth-close:hover {
      background: rgba(255, 255, 255, 0.18);
    }

    .auth-tabs {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1.5rem;
      padding-right: 2rem;
    }

    .auth-tab {
      padding: 7px 16px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: rgba(255, 255, 255, 0.05);
      color: rgba(255, 255, 255, 0.8);
      font-size: 13px;
      cursor: pointer;
      outline: none !important;
    }

    .auth-tab.active {
      background: linear-gradient(100deg, #ffffff 0%, #d7aaff 100%);
      color: #28123e;
      border-color: #ffffff;
      font-weight: 500;
    }

    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .auth-label {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      font-size: 12px;
      color: rgba(255, 255, 255, 0.8);
      letter-spacing: 0.8px;
    }

    .auth-password-wrap {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
    }

    .auth-input {
      width: 100%;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 12px;
      padding: 10px 14px;
      color: #ffffff;
      font-size: 13px;
      font-family: inherit;
      outline: none !important;
      transition: border-color 0.2s ease, background-color 0.2s ease;
    }

    .auth-input--password {
      padding-right: 40px;
    }

    .auth-input:focus {
      border-color: #d7aaff;
      background: rgba(255, 255, 255, 0.1);
    }

    .auth-eye-btn {
      position: absolute;
      right: 6px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 30px;
      height: 30px;
      border: none;
      border-radius: 50%;
      background: transparent;
      color: rgba(234, 220, 245, 0.72);
      cursor: pointer;
      outline: none !important;
      transition: color 0.2s ease, background-color 0.2s ease;
    }

    .auth-eye-btn:hover {
      color: #ffffff;
      background: rgba(215, 170, 255, 0.14);
    }

    .auth-error {
      margin: 0;
      font-size: 12px;
      color: #fca5a5;
    }

    .auth-submit {
      margin-top: 0.35rem;
      padding: 10px 20px;
      border-radius: 999px;
      border: none;
      background: linear-gradient(100deg, #ffffff 0%, #d7aaff 100%);
      color: #28123e;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      outline: none !important;
    }

    .auth-submit:disabled,
    .auth-tab:disabled,
    .auth-close:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `],
})
export class AuthModalComponent {
  private readonly httpAuth = inject(HttpAuthService);

  readonly authModalMode = this.httpAuth.authModalMode;
  readonly name = signal('');
  readonly email = signal('');
  readonly password = signal('');
  readonly confirmPassword = signal('');
  readonly showPassword = signal(false);
  readonly showConfirmPassword = signal(false);
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  openModal(mode: 'login' | 'register'): void {
    this.errorMessage.set(null);
    this.httpAuth.openModal(mode);
  }

  closeModal(): void {
    if (this.isSubmitting()) return;
    this.httpAuth.closeModal();
  }

  switchMode(mode: 'login' | 'register'): void {
    this.errorMessage.set(null);
    this.confirmPassword.set('');
    this.showPassword.set(false);
    this.showConfirmPassword.set(false);
    this.openModal(mode);
  }

  submit(mode: 'login' | 'register'): void {
    if (this.isSubmitting()) return;

    this.errorMessage.set(null);

    if (mode === 'register' && this.password() !== this.confirmPassword()) {
      this.errorMessage.set('Паролі не збігаються.');
      return;
    }

    this.isSubmitting.set(true);

    const request$ =
      mode === 'login'
        ? this.httpAuth.login(this.email(), this.password())
        : this.httpAuth.register(this.name(), this.email(), this.password());

    request$
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => {
          this.name.set('');
          this.email.set('');
          this.password.set('');
          this.confirmPassword.set('');
          this.showPassword.set(false);
          this.showConfirmPassword.set(false);
          this.isSubmitting.set(false);
          this.httpAuth.closeModal();
        },
        error: (err) => {
          this.errorMessage.set(err?.message || 'Помилка автентифікації.');
        },
      });
  }
}