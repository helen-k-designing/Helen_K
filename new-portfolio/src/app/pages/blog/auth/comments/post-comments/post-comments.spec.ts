import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { AuthService } from '../../../auth/auth.service';
import { PostCommentsComponent } from './post-comments';

describe('PostCommentsComponent', () => {
  let component: PostCommentsComponent;
  let fixture: ComponentFixture<PostCommentsComponent>;

  const authServiceMock = {
    currentUser: signal(null),
    openModal: vi.fn(),
  };

  beforeEach(async () => {
    authServiceMock.openModal.mockClear();

    await TestBed.configureTestingModule({
      imports: [PostCommentsComponent],
      providers: [{ provide: AuthService, useValue: authServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(PostCommentsComponent);
    fixture.componentRef.setInput('postId', 1);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
