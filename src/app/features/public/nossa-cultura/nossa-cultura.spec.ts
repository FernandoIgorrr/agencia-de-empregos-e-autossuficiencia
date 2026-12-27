import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NossaCultura } from './nossa-cultura';

describe('NossaCultura', () => {
  let component: NossaCultura;
  let fixture: ComponentFixture<NossaCultura>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NossaCultura],
    }).compileComponents();

    fixture = TestBed.createComponent(NossaCultura);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
