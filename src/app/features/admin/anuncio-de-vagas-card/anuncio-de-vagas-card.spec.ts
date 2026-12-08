import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnuncioDeVagasCard } from './anuncio-de-vagas-card';

describe('AnuncioDeVagasCard', () => {
  let component: AnuncioDeVagasCard;
  let fixture: ComponentFixture<AnuncioDeVagasCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AnuncioDeVagasCard],
    }).compileComponents();

    fixture = TestBed.createComponent(AnuncioDeVagasCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
