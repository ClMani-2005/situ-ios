import { TestBed } from '@angular/core/testing';
import { Periodos } from './periodos';

describe('Periodos', () => {
  let service: Periodos;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Periodos);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
