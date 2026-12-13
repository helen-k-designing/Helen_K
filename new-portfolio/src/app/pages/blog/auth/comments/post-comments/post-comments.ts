import { Component, computed, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BlogComment } from '../../../blog.model';
import { AuthService } from '../../../auth/auth.service';

const COMMENTS_STORAGE_KEY = 'helen_k_blog_comments_v1';

@Component({
  selector: 'app-post-comments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './post-comments.html',
  styleUrl: './post-comments.css',
})
export class PostCommentsComponent {
  readonly postId = input.required<number | string>();
  readonly authService = inject(AuthService);

  private readonly allComments = signal<BlogComment[]>(this.loadComments());

  readonly commentText = signal('');
  readonly errorMessage = signal<string | null>(null);
  readonly submittedNotice = signal(false);

  readonly comments = computed(() =>
    this.allComments().filter((c) => String(c.postId) === String(this.postId()))
  );

  onSubmit(): void {
    this.errorMessage.set(null);
    this.submittedNotice.set(false);

    const user = this.authService.currentUser();
    if (!user) {
      this.errorMessage.set('Увійдіть або зареєструйтеся, щоб залишити коментар.');
      return;
    }

    const text = this.commentText().trim();
    if (!text) {
      this.errorMessage.set('Введіть текст коментаря перед публікацією.');
      return;
    }

  const nextComment: BlogComment = {
  id: `cmt_${Date.now()}`,
  postId: this.postId(),
  authorName: user.name,
  authorRole: user.role,
  text,
  createdAt: new Date().toISOString(),
};

    const updated = [nextComment, ...this.allComments()];
    this.allComments.set(updated);
    this.commentText.set('');
    this.submittedNotice.set(true);
    this.persistComments(updated);
  }

  formatRelativeTime(isoString: string): string {
    const timestamp = new Date(isoString).getTime();
    if (Number.isNaN(timestamp)) {
      return isoString;
    }

    const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
    if (diffSec < 60) {
      return 'щойно';
    }

    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) {
      return `${diffMin} хв тому`;
    }

    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) {
      return `${diffHours} год тому`;
    }

    return this.formatFullDate(isoString);
  }

  formatFullDate(isoString: string): string {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) {
      return isoString;
    }

    return new Intl.DateTimeFormat('uk-UA', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }

  private loadComments(): BlogComment[] {
    if (typeof localStorage === 'undefined') {
      return [];
    }
    try {
      const raw = localStorage.getItem(COMMENTS_STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as BlogComment[]) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private persistComments(comments: BlogComment[]): void {
    if (typeof localStorage === 'undefined') {
      return;
    }
    try {
      localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(comments));
    } catch {
      // Ігноруємо помилки сховища
    }
  }
}