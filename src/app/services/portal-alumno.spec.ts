import { TestBed } from '@angular/core/testing';
import { PortalAlumno } from './portal-alumno';

describe('PortalAlumno', () => {
  let service: PortalAlumno;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PortalAlumno);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
