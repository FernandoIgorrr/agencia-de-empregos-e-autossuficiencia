import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GerenciaDeEmpregadores } from './gerencia-de-empregadores';

describe('GerenciaDeEmpregadores', () => {
  let component: GerenciaDeEmpregadores;
  let fixture: ComponentFixture<GerenciaDeEmpregadores>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GerenciaDeEmpregadores],
    }).compileComponents();

    fixture = TestBed.createComponent(GerenciaDeEmpregadores);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
