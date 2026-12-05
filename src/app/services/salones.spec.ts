import { TestBed } from '@angular/core/testing';
import { Salones } from './salones';

describe('Salones', () => {
  let service: Salones;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Salones);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
