import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VagaDetalhes } from './vaga-detalhes';

describe('VagaDetalhes', () => {
  let component: VagaDetalhes;
  let fixture: ComponentFixture<VagaDetalhes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VagaDetalhes],
    }).compileComponents();

    fixture = TestBed.createComponent(VagaDetalhes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
