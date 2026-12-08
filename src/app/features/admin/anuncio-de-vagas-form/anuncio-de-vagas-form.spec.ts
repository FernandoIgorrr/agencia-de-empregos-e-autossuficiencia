import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnuncioDeVagasForm } from './anuncio-de-vagas-form';

describe('AnuncioDeVagasForm', () => {
  let component: AnuncioDeVagasForm;
  let fixture: ComponentFixture<AnuncioDeVagasForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AnuncioDeVagasForm],
    }).compileComponents();

    fixture = TestBed.createComponent(AnuncioDeVagasForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
