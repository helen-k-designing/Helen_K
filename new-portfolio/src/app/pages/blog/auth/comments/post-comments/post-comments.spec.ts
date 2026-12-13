import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PostCommentsComponent } from './post-comments';

describe('PostCommentsComponent', () => {
  let component: PostCommentsComponent;
  let fixture: ComponentFixture<PostCommentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostCommentsComponent],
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