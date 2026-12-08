import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GerenciaDeAnunciosDeVagas } from './gerencia-de-anuncios-de-vagas';

describe('GerenciaDeAnunciosDeVagas', () => {
  let component: GerenciaDeAnunciosDeVagas;
  let fixture: ComponentFixture<GerenciaDeAnunciosDeVagas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GerenciaDeAnunciosDeVagas],
    }).compileComponents();

    fixture = TestBed.createComponent(GerenciaDeAnunciosDeVagas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
