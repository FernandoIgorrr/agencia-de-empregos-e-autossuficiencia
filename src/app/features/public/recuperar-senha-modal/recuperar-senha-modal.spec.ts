import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RecuperarSenhaModal } from './recuperar-senha-modal';

describe('RecuperarSenhaModal', () => {
  let component: RecuperarSenhaModal;
  let fixture: ComponentFixture<RecuperarSenhaModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecuperarSenhaModal],
    }).compileComponents();

    fixture = TestBed.createComponent(RecuperarSenhaModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
