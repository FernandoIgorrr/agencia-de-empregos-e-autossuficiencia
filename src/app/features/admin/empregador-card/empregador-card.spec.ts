import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmpregadorCard } from './empregador-card';

describe('EmpregadorCard', () => {
  let component: EmpregadorCard;
  let fixture: ComponentFixture<EmpregadorCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmpregadorCard],
    }).compileComponents();

    fixture = TestBed.createComponent(EmpregadorCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
