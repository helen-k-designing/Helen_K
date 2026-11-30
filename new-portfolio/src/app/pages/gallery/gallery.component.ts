import { Component, signal } from '@angular/core';
import { PROJECT_SLIDERS, ProjectSliderItem } from './gallery-sliders.data';
import { ProjectSliderComponent } from '../project-slider/project-slider.component';

@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [ProjectSliderComponent],
  styleUrls: [
    '../../shared/page-header.css',
   './gallery.component.css',
    './gallery-modal.css',
  ],
  template: `
    <section class="gallery-page" aria-labelledby="gallery-main-heading">
      <header class="page-header">
        <span class="page-eyebrow">Галерея робіт</span>
        <h1 id="gallery-main-heading" class="page-title">
          Проєкти та співпраці
        </h1>
        <p class="page-subtitle">
          Обрані кейси, візуальні добірки та приклади реалізованих інтерфейсів і проєктів.
        </p>
      </header>

      @for (item of sliders(); track item.id; let isFirst = $first) {
        <app-project-slider
          [project]="item"
          [isFirstProject]="isFirst"
        />
      }
    </section>
  `,
})
export class GalleryComponent {
  readonly sliders = signal<ProjectSliderItem[]>(PROJECT_SLIDERS);
}