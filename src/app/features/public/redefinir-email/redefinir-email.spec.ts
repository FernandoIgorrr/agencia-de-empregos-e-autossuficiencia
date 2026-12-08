import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RedefinirEmail } from './redefinir-email';

describe('RedefinirEmail', () => {
  let component: RedefinirEmail;
  let fixture: ComponentFixture<RedefinirEmail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RedefinirEmail],
    }).compileComponents();

    fixture = TestBed.createComponent(RedefinirEmail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
