import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResumeSubmit } from './resume-submit';

describe('ResumeSubmit', () => {
  let component: ResumeSubmit;
  let fixture: ComponentFixture<ResumeSubmit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResumeSubmit],
    }).compileComponents();

    fixture = TestBed.createComponent(ResumeSubmit);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
