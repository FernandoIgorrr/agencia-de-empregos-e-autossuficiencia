import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JobPostingManagement } from './job-posting-management';

describe('JobPostingManagement', () => {
  let component: JobPostingManagement;
  let fixture: ComponentFixture<JobPostingManagement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JobPostingManagement],
    }).compileComponents();

    fixture = TestBed.createComponent(JobPostingManagement);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
