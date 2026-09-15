import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmployerManagement } from './employer-management';

describe('EmployerManagement', () => {
  let component: EmployerManagement;
  let fixture: ComponentFixture<EmployerManagement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployerManagement],
    }).compileComponents();

    fixture = TestBed.createComponent(EmployerManagement);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
