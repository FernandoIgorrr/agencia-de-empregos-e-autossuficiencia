import { TestBed } from '@angular/core/testing';
import { AnuncioDeVagasService } from './anuncio-de-vagas.service';

describe('AnuncioDeVagasService', () => {
  let service: AnuncioDeVagasService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AnuncioDeVagasService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
