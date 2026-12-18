import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { CommonModule, ViewportScroller } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BlogService } from './blog.service';
import { BlogPost } from './blog.model';
import { UserProfile } from '../../user-profile/user-profile';
import { PostCommentsComponent } from './auth/comments/post-comments/post-comments';
import { AuthService } from './auth/auth.service';
import { AuthModalComponent } from './auth/auth-modal.component';
import { DeveloperPanelComponent } from './auth/developer-panel.component';

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    PostCommentsComponent,
    AuthModalComponent,
    DeveloperPanelComponent,
    UserProfile,
  ],
  templateUrl: './blog.component.html',
  styleUrls: [
    '../../shared/page-header.css',
    './blog.component.css',
    './blog-controls-actions.css',
    './blog-responsive.css',
    './blog-post-modal.css',
  ],
})
export class BlogComponent implements OnInit {
  private readonly viewportScroller = inject(ViewportScroller);
  private readonly destroyRef = inject(DestroyRef);
  readonly blogService = inject(BlogService);
  readonly authService = inject(AuthService);

  // Локальний стан форми редагування поста для адміна
  readonly editTitle = signal('');
  readonly editExcerpt = signal('');
  readonly editCategory = signal<string>('frontend');
  readonly editContent = signal('');
  readonly editCodeSnippet = signal('');

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.blogService.activePost() !== null) {
        this.blogService.closePost();
      }
    });
  }

  ngOnInit(): void {
    // Гарантуємо, що при відкритті сторінки блогу скрол зверху
    this.viewportScroller.scrollToPosition([0, 0]);
    window.scrollTo(0, 0);
  }

  onLikeClick(event: Event, postId: number | string): void {
    event.stopPropagation();
    this.blogService.toggleLike(postId);
  }

  beginEdit(post: BlogPost): void {
    if (!this.authService.isAdmin()) {
      return;
    }
    this.editTitle.set(post.title);
    this.editExcerpt.set(post.excerpt);
    this.editCategory.set(post.category);
    this.editContent.set(post.content.join('\n\n'));
    this.editCodeSnippet.set(post.codeSnippet ?? '');
    this.blogService.startEditPost(post.id);
  }

  saveEdit(postId: number | string): void {
    if (!this.authService.isAdmin()) {
      return;
    }
    this.blogService.updatePost(postId, {
      title: this.editTitle(),
      excerpt: this.editExcerpt(),
      category: this.editCategory(),
      contentText: this.editContent(),
      codeSnippet: this.editCodeSnippet(),
    });
  }

  removePost(postId: number | string): void {
    if (!this.authService.isAdmin()) {
      return;
    }
    this.blogService.deletePost(postId);
  }
}
