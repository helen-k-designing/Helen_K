import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, ViewportScroller } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BlogService } from './blog.service';
import { PostCommentsComponent } from './comments/post-comments/post-comments';

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [CommonModule, FormsModule, PostCommentsComponent],
  templateUrl: './blog.component.html',
  styleUrls: [
    '../../shared/page-header.css',
    './blog.component.css',
    './blog-responsive.css',
    './blog-post-modal.css',
  ],
})
export class BlogComponent implements OnInit {
  private readonly viewportScroller = inject(ViewportScroller);
  readonly blogService = inject(BlogService);

  ngOnInit(): void {
    // Гарантуємо, що при відкритті сторінки блогу скрол зверху
    this.viewportScroller.scrollToPosition([0, 0]);
    window.scrollTo(0, 0);
  }
}