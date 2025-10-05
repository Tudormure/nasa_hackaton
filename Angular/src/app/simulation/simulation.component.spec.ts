import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';

interface ImpactZone {
  lat: number;
  lon: number;
  radiusKm: number;
}

@Component({
  selector: 'app-simulation',
  templateUrl: './simulation.component.html',
  styleUrls: ['./simulation.component.css']
})
export class SimulationComponent implements OnInit {
  @ViewChild('map', { static: true }) map!: ElementRef;

  mass: number = 1000;
  velocity: number = 20000;
  impactZone: ImpactZone | null = null;

  handleMapClick(event: MouseEvent) {
    const rect = this.map.nativeElement.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const width = rect.width;
    const height = rect.height;

    const lon = (x / width) * 360 - 180;
    const lat = 90 - (y / height) * 180;

    this.impactZone = { lat, lon, radiusKm: 0 };
  }

  simulateImpact() {
    if (!this.impactZone) return;
    const radiusKm = Math.cbrt(this.mass * this.velocity / 1e7);
    this.impactZone.radiusKm = Number(radiusKm.toFixed(2));
  }

  latToPercent(lat: number): number {
    return 50 - (lat / 180) * 100;
  }
  lonToPercent(lon: number): number {
    return 50 + (lon / 360) * 100;
  }

  ngOnInit(): void {}
}
