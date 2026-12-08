import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnuncioDetalhesCard } from './anuncio-detalhes-card';

describe('AnuncioDetalhesCard', () => {
  let component: AnuncioDetalhesCard;
  let fixture: ComponentFixture<AnuncioDetalhesCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AnuncioDetalhesCard],
    }).compileComponents();

    fixture = TestBed.createComponent(AnuncioDetalhesCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
