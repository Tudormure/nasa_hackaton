// src/app/folder_test/neo-page/neo-page.component.ts
import { Component } from '@angular/core';
import { MeteorService, Coords } from '../meteor.service';

@Component({
  selector: 'app-neo-page',
  templateUrl: './neo-page.component.html',
  styleUrls: ['./neo-page.component.css']
})
export class NeoPageComponent {
  neoId: string = '3542519';
  coords: Coords | null = null;
  loading = false;
  error: string | null = null;

  constructor(private meteorService: MeteorService) {}

  fetchCoords() {
    this.loading = true;
    this.error = null;
    this.coords = null;

    this.meteorService.getNeoCoords(this.neoId).subscribe({
      next: data => {
        this.coords = data;
        this.loading = false;
      },
      error: err => {
        console.error(err);
        this.error = 'Failed to fetch coordinates';
        this.loading = false;
      }
    });
  }
}
