import { TestBed } from '@angular/core/testing';
import { NoticiasCursos } from './noticias-cursos';

describe('NoticiasCursos', () => {
  let service: NoticiasCursos;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NoticiasCursos);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
