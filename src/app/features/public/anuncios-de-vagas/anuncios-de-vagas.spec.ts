import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnunciosDeVagas } from './anuncios-de-vagas';

describe('AnunciosDeVagas', () => {
  let component: AnunciosDeVagas;
  let fixture: ComponentFixture<AnunciosDeVagas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AnunciosDeVagas],
    }).compileComponents();

    fixture = TestBed.createComponent(AnunciosDeVagas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
