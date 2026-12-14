import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PanelTecnico } from './panel-tecnico';

describe('PanelTecnico', () => {
  let component: PanelTecnico;
  let fixture: ComponentFixture<PanelTecnico>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PanelTecnico],
    }).compileComponents();

    fixture = TestBed.createComponent(PanelTecnico);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
