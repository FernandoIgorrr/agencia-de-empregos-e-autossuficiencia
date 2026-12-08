import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmpregadorForm } from './empregador-form';

describe('EmpregadorForm', () => {
  let component: EmpregadorForm;
  let fixture: ComponentFixture<EmpregadorForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmpregadorForm],
    }).compileComponents();

    fixture = TestBed.createComponent(EmpregadorForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
