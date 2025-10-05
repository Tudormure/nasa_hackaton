/* tslint:disable:no-unused-variable */

import { TestBed, waitForAsync, inject } from '@angular/core/testing';
import { MeteorService } from './meteor.service';

describe('Service: Meteor', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MeteorService]
    });
  });

  it('should ...', inject([MeteorService], (service: MeteorService) => {
    expect(service).toBeTruthy();
  }));
});
