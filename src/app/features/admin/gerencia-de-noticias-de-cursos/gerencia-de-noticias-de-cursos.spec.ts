import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GerenciaDeNoticiasDeCursos } from './gerencia-de-noticias-de-cursos';

describe('GerenciaDeNoticiasDeCursos', () => {
  let component: GerenciaDeNoticiasDeCursos;
  let fixture: ComponentFixture<GerenciaDeNoticiasDeCursos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GerenciaDeNoticiasDeCursos],
    }).compileComponents();

    fixture = TestBed.createComponent(GerenciaDeNoticiasDeCursos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
