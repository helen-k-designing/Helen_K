import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BlogComponent } from './blog.component';
import { AuthService } from './auth/auth.service';

describe('Blog', () => {
  let component: BlogComponent;
  let fixture: ComponentFixture<BlogComponent>;
  let authService: AuthService;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [BlogComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    authService = TestBed.inject(AuthService);
    fixture = TestBed.createComponent(BlogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should hide developer tools for guest role', async () => {
    authService.setDemoRole('guest');
    fixture.detectChanges();
    await fixture.whenStable();

    const devPanel = fixture.nativeElement.querySelector('app-developer-panel') as HTMLElement | null;
    const isHiddenOrEmpty =
      devPanel === null ||
      devPanel.children.length === 0 && (devPanel.textContent?.trim() ?? '') === '';

    expect(isHiddenOrEmpty).toBe(true);
  });

  it('should render developer tools for developer role', async () => {
    authService.setDemoRole('developer');
    fixture.detectChanges();
    await fixture.whenStable();

    const devPanel = fixture.nativeElement.querySelector('app-developer-panel');
    expect(devPanel).not.toBeNull();
  });
});
