import { CommonModule } from '@angular/common';
import { Component, OnInit, AfterViewInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Router } from '@angular/router';
import * as Cesium from 'cesium';
import { ChatbotComponent } from '../chatbot/chatbot';
import { Meteorite, MeteorService } from '../meteor.service';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';

interface ImpactZone {
  lat: number;
  lon: number;
  radiusKm: number;
  depthM?: number;
  magnitude?: number;
}

@Component({
  selector: 'app-simulation',
  templateUrl: './simulation.component.html',
  styleUrls: ['./simulation.component.css'],
  imports: [FormsModule,CommonModule,MatGridListModule,MatIconModule,MatToolbarModule,ChatbotComponent,  MatSelectModule,
  MatFormFieldModule]
})
export class SimulationComponent implements OnInit, AfterViewInit {
  mass = 1000;
  velocity = 20000;
  impactZone: ImpactZone | null = null;
  viewer!: Cesium.Viewer;
  impactMarker!: Cesium.Entity | null;

  meteorites: Meteorite[] = [];
  selectedMeteorite: Meteorite | null = null;


  constructor(private router: Router,private meteorService: MeteorService) {}

  ngOnInit(): void {
    this.loadMeteorites();
  }

    loadMeteorites() {
    this.meteorService.getMeteorites().then((data) => {
      this.meteorites = data;
    }).catch(err => console.error(err));
  }
  onMeteoriteSelected() {
    if (this.selectedMeteorite) {
      if(this.selectedMeteorite.mass){
        this.mass = this.selectedMeteorite.mass/1000; // convert to kg
      }
      else{
        this.mass = 0;
      }
      this.velocity = this.selectedMeteorite.velocity || 0;
    }
  }

  async ngAfterViewInit() {
  // Setează baza Cesium pentru public
  (window as any).CESIUM_BASE_URL = '/';
  Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJhZTQ2ODM0NC00ZjU0LTRmN2QtOTE3YS01MTEyZDZmMTlhZWQiLCJpZCI6MzQ3MzgyLCJpYXQiOjE3NTk2NTY4ODl9.yBLfZe-NeeNoygERbZmMa05vuDn0-AfcW-98tk6HD4M';

  // Creează Viewer-ul Cesium
  this.viewer = new Cesium.Viewer('cesiumContainer', {
    terrainProvider: await Cesium.createWorldTerrainAsync(),
    baseLayerPicker: false,
    geocoder: false,
    homeButton: false,
    sceneModePicker: false,
    navigationHelpButton: false,
    infoBox: false,
    selectionIndicator: false,
    fullscreenButton: false,
    animation: false,
    timeline: false
  });

  // Adaugă imagery local dacă există tile-uri în public/Assets/Textures/Satellite
  const imageryProvider = new Cesium.UrlTemplateImageryProvider({
    url: '/Assets/Textures/Satellite/{z}/{x}/{y}.jpg'
  });
  this.viewer.scene.imageryLayers.addImageryProvider(imageryProvider);

  // Click pe glob pentru multiple markere
 this.viewer.screenSpaceEventHandler.setInputAction(
  (click: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
    const pickedPosition = this.viewer.scene.pickPosition(click.position);
    if (pickedPosition) {
      const cartographic = Cesium.Cartographic.fromCartesian(pickedPosition);
      const lat = Cesium.Math.toDegrees(cartographic.latitude);
      const lon = Cesium.Math.toDegrees(cartographic.longitude);

      this.impactZone = { lat, lon, radiusKm: 0 };

      const position = new Cesium.ConstantPositionProperty(
        Cesium.Cartesian3.fromDegrees(lon, lat)
      );

if (this.impactMarker) {
  // marker existent – îl mutăm la noua poziție
  this.impactMarker.position = position;
  this.impactMarker.ellipse = undefined; // resetează craterul anterior
} else {
  // creează markerul pentru prima dată
  this.impactMarker = this.viewer.entities.add({
    position: position,
    point: { pixelSize: 10, color: Cesium.Color.AQUA },
    ellipse: undefined
  });
}

    }
  },
  Cesium.ScreenSpaceEventType.LEFT_CLICK
);



  
const cesiumContainer = document.getElementById('cesiumContainer')!;
const resizeObserver = new ResizeObserver(() => {
  const canvas = this.viewer.scene.canvas;
  canvas.width = cesiumContainer.clientWidth;
  canvas.height = cesiumContainer.clientHeight;
  this.viewer.resize();
  this.viewer.scene.requestRender();
});
resizeObserver.observe(cesiumContainer);
}

  

 simulateImpact() {
  if (!this.impactZone || !this.impactMarker) return;

  const m = this.mass;
  const v = this.velocity;
  const density = 2500;
  const E = 0.5 * m * v * v;
  const radiusM = 1.161 * Math.pow(E / density, 0.333); // in meters
  const depthM = radiusM / 5;
  const magnitude = (2/3)*(Math.log10(E) -4.8);

  this.impactZone.radiusKm = +(radiusM / 1000).toFixed(2);
  this.impactZone.depthM = +depthM.toFixed(1);
  this.impactZone.magnitude = +magnitude.toFixed(2);

  // Draw the crater as an ellipse on the globe
this.impactMarker.ellipse = new Cesium.EllipseGraphics({
  semiMajorAxis: radiusM,        // raza craterului în metri
  semiMinorAxis: radiusM,
  material: Cesium.Color.AQUA.withAlpha(0.4), // transparent
  height: 0,                     // nivelul la sol
  extrudedHeight: -depthM,       // adâncimea craterului
  outline: true,
  outlineColor:Cesium.Color.AQUA
});

}


  handleSearch() {
    this.router.navigate(['']);
  }
}
