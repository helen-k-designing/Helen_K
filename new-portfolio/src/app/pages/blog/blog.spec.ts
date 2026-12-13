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

  it('should hide developer tools for guest role', () => {
    authService.setDemoRole('guest');
    fixture.detectChanges();

    const devPanel = fixture.nativeElement.querySelector('app-developer-panel');
    expect(devPanel).toBeNull();
  });

  it('should render developer tools for developer role', () => {
    authService.setDemoRole('developer');
    fixture.detectChanges();

    const devPanel = fixture.nativeElement.querySelector('app-developer-panel');
    expect(devPanel).not.toBeNull();
  });
});