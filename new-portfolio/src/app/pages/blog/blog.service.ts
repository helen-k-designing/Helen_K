import { computed, Injectable, signal } from '@angular/core';
import { BLOG_POSTS } from './blog.data';
import { BlogCategory, BlogPost } from './blog.model';

export interface BlogCategoryOption {
  id: BlogCategory;
  label: string;
}

@Injectable({
  providedIn: 'root',
})
export class BlogService {
  // 1. Базове сховище всіх статей
  private readonly postsSignal = signal<BlogPost[]>(BLOG_POSTS);

  // 2. Стан фільтрів та активної статті для сторінки Блогу
  readonly selectedCategory = signal<BlogCategory>('all');
  readonly searchQuery = signal<string>('');
  readonly activePost = signal<BlogPost | null>(null);

  // 3. Довідник категорій для кнопок-пігулок
  readonly categories: BlogCategoryOption[] = [
    { id: 'all', label: 'Усі дописи' },
    { id: 'frontend', label: 'Frontend' },
    { id: 'design', label: 'Дизайн та UI' },
    { id: 'career', label: 'Кар’єрний шлях' },
  ];

  // 4. Публічний доступ до всіх статей тільки для читання
  readonly posts = this.postsSignal.asReadonly();

  // 5. Перші 3 статті для карток напрямів на головній сторінці
  readonly featuredPosts = computed<BlogPost[]>(() =>
    this.postsSignal().slice(0, 3)
  );

  // 6. Відфільтровані статті за категорією та пошуковим запитом
  readonly filteredPosts = computed<BlogPost[]>(() => {
    const category = this.selectedCategory();
    const query = this.searchQuery().trim().toLowerCase();

    return this.postsSignal().filter((post) => {
      const matchesCategory = category === 'all' || post.category === category;

      if (!matchesCategory) {
        return false;
      }

      if (!query) {
        return true;
      }

      const matchesTitle = post.title.toLowerCase().includes(query);
      const matchesExcerpt = post.excerpt.toLowerCase().includes(query);
      const matchesCategoryLabel = post.categoryLabel.toLowerCase().includes(query);
      const matchesTags = post.tags.some((tag) =>
        tag.toLowerCase().includes(query)
      );

      return matchesTitle || matchesExcerpt || matchesCategoryLabel || matchesTags;
    });
  });

  // 7. Пошук статті за id (використовується на сторінці деталей /blog/:id)
  getPostById(id: string | number | null | undefined): BlogPost | undefined {
    if (id === null || id === undefined) {
      return undefined;
    }

    const normalizedId = String(id).trim();
    if (!normalizedId) {
      return undefined;
    }

    return this.postsSignal().find((post) => String(post.id) === normalizedId);
  }

  // 8. Керування фільтрами та пошуком
  setCategory(category: BlogCategory): void {
    this.selectedCategory.set(category);
  }

  setSearchQuery(query: string): void {
    this.searchQuery.set(query);
  }

  resetFilters(): void {
    this.selectedCategory.set('all');
    this.searchQuery.set('');
  }

  // 9. Керування модалкою читання статті на сторінці Блогу
  openPost(post: BlogPost): void {
    this.activePost.set(post);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
  }

  closePost(): void {
    this.activePost.set(null);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }
}