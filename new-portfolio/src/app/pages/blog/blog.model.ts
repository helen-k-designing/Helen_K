export type BlogCategory = 'all' | 'frontend' | 'design' | 'career';

export type UserRole = 'guest' | 'user' | 'admin' | 'developer';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Exclude<UserRole, 'guest'>;
  firstName?: string;
  lastName?: string;
  birthDate?: string; // Формат YYYY-MM-DD для <input type="date">
  bio?: string;
}

export interface BlogComment {
  id: string;
  postId: number | string;
  authorName: string;
  authorRole: Exclude<UserRole, 'guest'>;
  text: string;
  createdAt: string; // ISO string для точного відображення часу публікації
}

export interface BlogPost {
  id: number | string;
  title: string;
  excerpt: string;
  content: string[];
  codeSnippet?: string;
  category: Exclude<BlogCategory, 'all'> | string;
  categoryLabel: string;
  date: string;
  readTime: string;
  imageUrl?: string;
  tags: string[];
  likes: number;
}