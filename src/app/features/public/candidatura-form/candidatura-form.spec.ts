import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CandidaturaForm } from './candidatura-form';

describe('CandidaturaForm', () => {
  let component: CandidaturaForm;
  let fixture: ComponentFixture<CandidaturaForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CandidaturaForm],
    }).compileComponents();

    fixture = TestBed.createComponent(CandidaturaForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
