import { computed, Injectable, signal } from '@angular/core';
import { AuthUser } from '../blog.model';
import { getPermissionsForRole, UserRole } from './roles.model';

export type AuthModalMode = 'login' | 'register' | null;

export interface ProfileUpdatePayload {
  firstName: string;
  lastName: string;
  birthDate?: string;
  bio?: string;
}

const CURRENT_USER_KEY = 'helen_k_auth_user_v1';
const USERS_DB_KEY = 'helen_k_users_db_v1';

interface StoredUser extends AuthUser {
  password: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly currentUserSignal = signal<AuthUser | null>(
    this.loadCurrentUser()
  );
  readonly authModalMode = signal<AuthModalMode>(null);
  readonly isProfileModalOpen = signal(false);

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly currentRole = computed<UserRole>(
    () => this.currentUserSignal()?.role ?? 'guest'
  );
  readonly permissions = computed(() =>
    getPermissionsForRole(this.currentRole())
  );

  readonly isAuthenticated = computed(() => this.currentUserSignal() !== null);
  readonly isAdmin = computed(() => this.currentRole() === 'admin');
  readonly isDeveloper = computed(() => this.currentRole() === 'developer');

  readonly canComment = computed(() => this.permissions().canComment);
  readonly canManagePosts = computed(() => this.permissions().canManagePosts);
  readonly canModerateComments = computed(
    () => this.permissions().canModerateComments
  );
  readonly canAccessDeveloperTools = computed(
    () => this.permissions().canAccessDeveloperTools
  );

  openModal(mode: Exclude<AuthModalMode, null>): void {
    this.isProfileModalOpen.set(false);
    this.authModalMode.set(mode);
  }

  closeModal(): void {
    this.authModalMode.set(null);
  }

  openProfileModal(): void {
    if (this.currentUserSignal()) {
      this.authModalMode.set(null);
      this.isProfileModalOpen.set(true);
    }
  }

  closeProfileModal(): void {
    this.isProfileModalOpen.set(false);
  }

  login(email: string, password: string): { ok: boolean; error?: string } {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return { ok: false, error: 'Заповніть email та пароль.' };
    }

    const users = this.loadUsers();
    const found = users.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
    );

    if (!found) {
      return { ok: false, error: 'Невірний email або пароль.' };
    }

    const publicUser = this.toPublicUser(found);

    this.currentUserSignal.set(publicUser);
    this.persistCurrentUser(publicUser);
    this.closeModal();
    return { ok: true };
  }

  register(
    name: string,
    email: string,
    password: string
  ): { ok: boolean; error?: string } {
    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedName || !normalizedEmail || password.length < 4) {
      return {
        ok: false,
        error: 'Вкажіть ім’я, коректний email та пароль (від 4 символів).',
      };
    }

    const users = this.loadUsers();
    const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists) {
      return { ok: false, error: 'Користувач із таким email уже зареєстрований.' };
    }

    const nameParts = trimmedName.split(/\s+/).filter(Boolean);

    const newUser: StoredUser = {
      id: `user_${Date.now()}`,
      name: trimmedName,
      firstName: nameParts[0] ?? trimmedName,
      lastName: nameParts.length > 1 ? nameParts.slice(1).join(' ') : undefined,
      email: normalizedEmail,
      password,
      role: 'user',
    };

    users.push(newUser);
    this.persistUsers(users);

    const publicUser = this.toPublicUser(newUser);

    this.currentUserSignal.set(publicUser);
    this.persistCurrentUser(publicUser);
    this.closeModal();
    return { ok: true };
  }

  updateProfile(patch: ProfileUpdatePayload): { ok: boolean; error?: string } {
    const current = this.currentUserSignal();
    if (!current) {
      return { ok: false, error: 'Спочатку увійдіть в акаунт.' };
    }

    const firstName = patch.firstName.trim();
    const lastName = patch.lastName.trim();
    const birthDate = (patch.birthDate ?? '').trim();
    const bio = (patch.bio ?? '').trim();

    if (!firstName) {
      return { ok: false, error: 'Вкажіть ім’я.' };
    }

    if (birthDate && !this.isValidBirthDate(birthDate)) {
      return {
        ok: false,
        error: 'Дата народження не може бути в майбутньому.',
      };
    }

    const fullName =
      [firstName, lastName].filter(Boolean).join(' ') || current.name;

    const updatedUser: AuthUser = {
      ...current,
      firstName,
      lastName: lastName || undefined,
      name: fullName,
      birthDate: birthDate || undefined,
      bio: bio || undefined,
    };

    this.currentUserSignal.set(updatedUser);
    this.persistCurrentUser(updatedUser);
    this.syncUserInDatabase(updatedUser);
    this.closeProfileModal();

    return { ok: true };
  }

  logout(): void {
    this.isProfileModalOpen.set(false);
    this.currentUserSignal.set(null);
    this.persistCurrentUser(null);
  }

  // Допоміжний метод для демонстрації різних ролей у локальному демо-режимі
  setDemoRole(role: UserRole): void {
    if (role === 'guest') {
      this.logout();
      return;
    }

    const existing = this.currentUserSignal();
    const demoUser: AuthUser = {
      ...existing,
      id: existing?.id ?? `demo_${role}`,
      name: existing?.name ?? `Demo ${role}`,
      email: existing?.email ?? `${role}@local.demo`,
      role,
    };

    this.currentUserSignal.set(demoUser);
    this.persistCurrentUser(demoUser);
  }

  private toPublicUser(stored: StoredUser): AuthUser {
    return {
      id: stored.id,
      name: stored.name,
      email: stored.email,
      role: stored.role,
      firstName: stored.firstName,
      lastName: stored.lastName,
      birthDate: stored.birthDate,
      bio: stored.bio,
    };
  }

  private isValidBirthDate(dateStr: string): boolean {
    const parsed = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) {
      return false;
    }
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    return parsed <= today;
  }

  private syncUserInDatabase(updatedUser: AuthUser): void {
    if (typeof localStorage === 'undefined') {
      return;
    }
    try {
      const raw = localStorage.getItem(USERS_DB_KEY);
      if (!raw) {
        return;
      }
      const users = JSON.parse(raw) as StoredUser[];
      if (!Array.isArray(users)) {
        return;
      }

      const nextUsers = users.map((u) =>
        u.id === updatedUser.id
          ? {
              ...u,
              firstName: updatedUser.firstName,
              lastName: updatedUser.lastName,
              name: updatedUser.name,
              birthDate: updatedUser.birthDate,
              bio: updatedUser.bio,
            }
          : u
      );
      localStorage.setItem(USERS_DB_KEY, JSON.stringify(nextUsers));
    } catch {
      // Ігноруємо помилки сховища
    }
  }

  private loadUsers(): StoredUser[] {
    if (typeof localStorage === 'undefined') {
      return [];
    }
    try {
      const raw = localStorage.getItem(USERS_DB_KEY);
      const parsed = raw ? (JSON.parse(raw) as StoredUser[]) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private persistUsers(users: StoredUser[]): void {
    if (typeof localStorage === 'undefined') {
      return;
    }
    try {
      localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
    } catch {
      // Ігноруємо помилки сховища
    }
  }

  private loadCurrentUser(): AuthUser | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }
    try {
      const raw = localStorage.getItem(CURRENT_USER_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  }

  private persistCurrentUser(user: AuthUser | null): void {
    if (typeof localStorage === 'undefined') {
      return;
    }
    try {
      if (user) {
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(CURRENT_USER_KEY);
      }
    } catch {
      // Ігноруємо помилки сховища
    }
  }
}