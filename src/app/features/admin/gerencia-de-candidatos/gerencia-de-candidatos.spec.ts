import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GerenciaDeCandidatos } from './gerencia-de-candidatos';

describe('GerenciaDeCandidatos', () => {
  let component: GerenciaDeCandidatos;
  let fixture: ComponentFixture<GerenciaDeCandidatos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GerenciaDeCandidatos],
    }).compileComponents();

    fixture = TestBed.createComponent(GerenciaDeCandidatos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
