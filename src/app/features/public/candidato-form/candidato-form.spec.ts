import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CandidatoForm } from './candidato-form';

describe('CandidatoForm', () => {
  let component: CandidatoForm;
  let fixture: ComponentFixture<CandidatoForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CandidatoForm],
    }).compileComponents();

    fixture = TestBed.createComponent(CandidatoForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
