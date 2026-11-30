import {
  Component,
  computed,
  HostListener,
  inject,
  input,
  signal,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { GallerySlide, ProjectSliderItem } from '../gallery/gallery-sliders.data';

@Component({
  selector: 'app-project-slider',
  standalone: true,
  templateUrl: './project-slider.component.html',
  styleUrls: [
    './project-slider.component.css',
    './project-slider-responsive.css',
  ],
})
export class ProjectSliderComponent {
  private readonly sanitizer = inject(DomSanitizer);

  readonly project = input.required<ProjectSliderItem>();
  readonly isFirstProject = input<boolean>(false);

  readonly activeIndex = signal<number>(0);
  readonly isHovered = signal<boolean>(false);
  readonly isFullscreenOpen = signal<boolean>(false);

  readonly slides = computed<GallerySlide[]>(() => this.project().slides ?? []);

  readonly currentSlide = computed<GallerySlide | null>(() => {
    const list = this.slides();
    if (!list.length) return null;
    const safeIndex = Math.min(Math.max(this.activeIndex(), 0), list.length - 1);
    return list[safeIndex];
  });

  readonly currentMediaType = computed<'photo' | 'youtube' | 'video'>(() => {
    const slide = this.currentSlide();
    if (!slide) return 'photo';
    if (slide.type) return slide.type;
    const lower = slide.src.toLowerCase();
    if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
    if (lower.endsWith('.mp4') || lower.endsWith('.webm') || lower.endsWith('.mov')) return 'video';
    return 'photo';
  });

  readonly safeYoutubeUrl = computed<SafeResourceUrl | null>(() => {
    const slide = this.currentSlide();
    if (!slide || this.currentMediaType() !== 'youtube') return null;
    return this.sanitizer.bypassSecurityTrustResourceUrl(slide.src);
  });

  selectSlide(index: number): void {
    const count = this.slides().length;
    if (!count) return;
    this.activeIndex.set(((index % count) + count) % count);
  }

  next(): void {
    this.selectSlide(this.activeIndex() + 1);
  }

  prev(): void {
    this.selectSlide(this.activeIndex() - 1);
  }

  openFullscreen(): void {
    if (this.currentSlide()) {
      this.isHovered.set(false);
      this.isFullscreenOpen.set(true);
    }
  }

  closeFullscreen(): void {
    this.isFullscreenOpen.set(false);
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

    if (this.isFullscreenOpen()) {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.closeFullscreen();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        this.next();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        this.prev();
      }
      return;
    }

    if (!this.isHovered()) return;

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.prev();
    }
  }
}