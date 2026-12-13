import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from '../../../../environments/environment';
import { BlogService } from '../blog.service';
import { AuthService } from './auth.service';
import { UserRole } from '../blog.model';

@Component({
  selector: 'app-developer-panel',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (authService.canAccessDeveloperTools()) {
      <aside class="dev-panel" aria-label="Діагностична панель розробника">
        <div class="dev-panel__header">
          <span class="dev-panel__badge">DEV TOOLS</span>
          <span class="dev-panel__role">Роль: {{ authService.currentRole() }}</span>
        </div>

        <dl class="dev-panel__meta">
          <div>
            <dt>Provider</dt>
            <dd>{{ env.backendProvider }}</dd>
          </div>
          <div>
            <dt>Mock backend</dt>
            <dd>{{ env.useMockBackend ? 'true (localStorage)' : 'false' }}</dd>
          </div>
          <div>
            <dt>Production</dt>
            <dd>{{ env.production ? 'true' : 'false' }}</dd>
          </div>
          <div>
            <dt>Постів у стані</dt>
            <dd>{{ blogService.posts().length }}</dd>
          </div>
        </dl>

        <div class="dev-panel__section">
          <span class="dev-panel__label">Швидка перевірка ролей:</span>
          <div class="dev-panel__roles">
            @for (role of roles; track role) {
              <button
                type="button"
                class="dev-chip"
                [class.is-active]="authService.currentRole() === role"
                (click)="switchRole(role)">
                {{ role }}
              </button>
            }
          </div>
        </div>

        <div class="dev-panel__actions">
          <button
            type="button"
            class="dev-reset-btn"
            [disabled]="isResetting()"
            (click)="resetDemo()">
            {{ isResetting() ? 'Скидання...' : 'Скинути демо-дані' }}
          </button>

          @if (statusMessage()) {
            <span class="dev-panel__status">{{ statusMessage() }}</span>
          }
        </div>
      </aside>
    }
  `,
  styles: [`
    .dev-panel {
      margin: 1.5rem 0;
      padding: 1.15rem 1.35rem;
      border-radius: 18px;
      background: rgba(35, 19, 61, 0.9);
      border: 1px solid rgba(215, 170, 255, 0.32);
      color: #ffffff;
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
    }

    .dev-panel__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      margin-bottom: 0.9rem;
    }

    .dev-panel__badge {
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.8px;
      background: rgba(185, 139, 224, 0.22);
      color: #e9d5ff;
      border: 1px solid rgba(215, 170, 255, 0.35);
    }

    .dev-panel__role {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.78);
    }

    .dev-panel__meta {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: 0.65rem;
      margin: 0 0 1rem;
    }

    .dev-panel__meta div {
      padding: 0.55rem 0.7rem;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.05);
    }

    .dev-panel__meta dt {
      font-size: 11px;
      color: rgba(255, 255, 255, 0.58);
      margin-bottom: 2px;
    }

    .dev-panel__meta dd {
      margin: 0;
      font-size: 12px;
      font-weight: 500;
      color: #f3e8ff;
    }

    .dev-panel__section {
      margin-bottom: 1rem;
    }

    .dev-panel__label {
      display: block;
      font-size: 12px;
      color: rgba(255, 255, 255, 0.75);
      margin-bottom: 0.45rem;
    }

    .dev-panel__roles {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
    }

    .dev-chip {
      padding: 5px 12px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.16);
      background: rgba(255, 255, 255, 0.06);
      color: rgba(255, 255, 255, 0.85);
      font-size: 12px;
      cursor: pointer;
      outline: none !important;
    }

    .dev-chip.is-active {
      background: linear-gradient(100deg, #ffffff 0%, #d7aaff 100%);
      color: #28123e;
      border-color: #ffffff;
      font-weight: 500;
    }

    .dev-panel__actions {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    .dev-reset-btn {
      padding: 8px 16px;
      border-radius: 999px;
      border: 1px solid rgba(215, 170, 255, 0.45);
      background: rgba(185, 139, 224, 0.18);
      color: #ffffff;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      outline: none !important;
    }

    .dev-reset-btn:hover:not(:disabled) {
      background: rgba(215, 170, 255, 0.3);
    }

    .dev-panel__status {
      font-size: 12px;
      color: #d8b4fe;
    }
  `],
})
export class DeveloperPanelComponent {
  readonly authService = inject(AuthService);
  readonly blogService = inject(BlogService);
  readonly env = environment;

  readonly roles: UserRole[] = ['guest', 'user', 'admin', 'developer'];
  readonly isResetting = signal(false);
  readonly statusMessage = signal<string | null>(null);

  switchRole(role: UserRole): void {
    this.statusMessage.set(null);
    this.authService.setDemoRole(role);
  }

  async resetDemo(): Promise<void> {
    this.isResetting.set(true);
    this.statusMessage.set(null);

    try {
      await this.blogService.resetDemoData();
      this.statusMessage.set('Демо-дані скинуто до початкового стану.');
    } finally {
      this.isResetting.set(false);
    }
  }
}