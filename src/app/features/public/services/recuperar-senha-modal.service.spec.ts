import { TestBed } from '@angular/core/testing';
import { RecuperarSenhaModalService } from './recuperar-senha-modal.service';

describe('RecuperarSenhaModalService', () => {
  let service: RecuperarSenhaModalService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RecuperarSenhaModalService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
