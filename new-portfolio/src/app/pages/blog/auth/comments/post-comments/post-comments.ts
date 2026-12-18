import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../auth/auth.service';
import { CommentsService } from '../comments.service';

@Component({
  selector: 'app-post-comments',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './post-comments.html',
  styleUrl: './post-comments.css',
})
export class PostCommentsComponent {
  readonly postId = input.required<number | string>();
  readonly authService = inject(AuthService);
  private readonly commentsService = inject(CommentsService);

  readonly commentText = signal('');
  readonly errorMessage = signal<string | null>(null);
  readonly submittedNotice = signal(false);

  readonly comments = computed(() =>
    this.commentsService.commentsForPost(this.postId())()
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

    const added = this.commentsService.addComment(
      this.postId(),
      user.name,
      text,
      user.role
    );

    if (!added) {
      this.errorMessage.set('Не вдалося опублікувати коментар.');
      return;
    }

    this.commentText.set('');
    this.submittedNotice.set(true);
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
}
