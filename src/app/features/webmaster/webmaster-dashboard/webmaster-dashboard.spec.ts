import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WebmasterDashboard } from './webmaster-dashboard';

describe('WebmasterDashboard', () => {
  let component: WebmasterDashboard;
  let fixture: ComponentFixture<WebmasterDashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WebmasterDashboard],
    }).compileComponents();

    fixture = TestBed.createComponent(WebmasterDashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
