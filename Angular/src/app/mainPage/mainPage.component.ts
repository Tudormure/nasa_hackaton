import { Component, ElementRef, AfterViewInit, ViewChild, OnInit } from '@angular/core';
import * as THREE from 'three';
import Globe from 'three-globe';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatGridListModule } from '@angular/material/grid-list';
import { MeteorService } from '../meteor.service';
import { Router } from '@angular/router';
import { ChatbotComponent } from '../chatbot/chatbot';

@Component({
  selector: 'app-mainPage',
  templateUrl: './mainPage.component.html',
  styleUrls: ['./mainPage.component.css'],
  standalone: true,
  imports: [CommonModule, MatToolbarModule, MatIconModule, MatGridListModule,ChatbotComponent]
})
export class MainPageComponent implements OnInit, AfterViewInit {

  @ViewChild('globeContainer', { static: true }) globeContainer!: ElementRef;

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private globe!: Globe;
  private controls!: OrbitControls;

  selectedMeteorite: any = null;
  meteoriteData: any[] = [];

private planetData: any[] = [
  { name: 'Mercury', distance: 25, size: 2, texture: 'https://upload.wikimedia.org/wikipedia/commons/4/4a/Mercury_in_true_color.jpg' },
  { name: 'Venus', distance: 40, size: 4, texture: 'https://upload.wikimedia.org/wikipedia/commons/e/e5/Venus-real_color.jpg' },
  { name: 'Earth', distance: 60, size: 4.5, texture: 'https://upload.wikimedia.org/wikipedia/commons/9/97/The_Earth_seen_from_Apollo_17.jpg' },
  { name: 'Mars', distance: 80, size: 3, texture: 'https://upload.wikimedia.org/wikipedia/commons/0/02/OSIRIS_Mars_true_color.jpg' },
  { name: 'Jupiter', distance: 120, size: 10, texture: 'https://upload.wikimedia.org/wikipedia/commons/e/e2/Jupiter.jpg' },
  { name: 'Saturn', distance: 160, size: 9, texture: 'https://upload.wikimedia.org/wikipedia/commons/c/c7/Saturn_during_Equinox.jpg' },
  { name: 'Uranus', distance: 200, size: 7, texture: 'https://upload.wikimedia.org/wikipedia/commons/3/3d/Uranus2.jpg' },
  { name: 'Neptune', distance: 240, size: 7, texture: 'https://upload.wikimedia.org/wikipedia/commons/5/56/Neptune_Full.jpg' },
];




   private addSun() {
    const sunGeometry = new THREE.SphereGeometry(12, 32, 32);
    const sunMaterial = new THREE.MeshBasicMaterial({ color: 0xffcc00 });
    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    this.scene.add(sun);
  }

private addPlanets() {
  const loader = new THREE.TextureLoader();

  this.planetData.forEach((planet) => {
    // Planeta
    const geometry = new THREE.SphereGeometry(planet.size, 32, 32);
    const material = new THREE.MeshStandardMaterial({
      map: loader.load(planet.texture),
    });
    const mesh = new THREE.Mesh(geometry, material);

    // 🌟 Randomizează poziția pe orbită
    const angle = Math.random() * 2 * Math.PI; // unghi random 0-360°
    mesh.position.x = Math.cos(angle) * planet.distance;
    mesh.position.z = Math.sin(angle) * planet.distance;
    mesh.position.y = 0; // dacă vrei planetele pe același plan

    mesh.userData = planet;

    this.scene.add(mesh);

    // Orbită
    const orbitMaterial = new THREE.LineBasicMaterial({ color: 0x888888 });
    const segments = 64;
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * 2 * Math.PI;
      points.push(new THREE.Vector3(Math.cos(theta) * planet.distance, 0, Math.sin(theta) * planet.distance));
    }
    const orbitGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const orbit = new THREE.LineLoop(orbitGeometry, orbitMaterial);
    this.scene.add(orbit);
  });
}



  constructor(private meteorService: MeteorService,private router: Router) {}

  async ngOnInit(): Promise<void> {
    try {
      this.meteoriteData = await this.meteorService.getMeteorites();
      console.log('✅ Meteoriți încărcați:', this.meteoriteData);

      // Adăugăm meteoriții doar după ce datele sunt disponibile
      this.addMeteorites();
    } catch (error) {
      console.error('❌ Eroare:', error);
    }
  }

  ngAfterViewInit(): void {
    this.initScene();
    //this.addGlobe();
    this.addSun();
    this.addPlanets();
    this.addClickListener();
    this.animate();
  }

 private initScene() {
  const width = this.globeContainer.nativeElement.clientWidth;
  const height = this.globeContainer.nativeElement.clientHeight;

  this.scene = new THREE.Scene();
  const loader = new THREE.TextureLoader();
loader.load('', (texture) => {
  this.scene.background = texture; // setează fundalul
});

  this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 2000);
  // Poziția inițială a camerei
  this.camera.position.set(300, 100, 200); // X, Y, Z - aici setezi unghiul de pornire

  this.renderer = new THREE.WebGLRenderer({ antialias: true });
  this.renderer.setSize(width, height);
  this.globeContainer.nativeElement.appendChild(this.renderer.domElement);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
  this.scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
  directionalLight.position.set(100, 50, 100);
  this.scene.add(directionalLight);

  this.controls = new OrbitControls(this.camera, this.renderer.domElement);
  this.controls.enableZoom = true;
  this.controls.enablePan = false;
  this.controls.rotateSpeed = 0.5;
  this.controls.zoomSpeed = 1.2;

  // Setează punctul țintă către care privește camera
  this.controls.target.set(0, 0, 0);
  this.controls.update();
}


  private addGlobe() {
    this.globe = new Globe({ animateIn: false })
      .globeImageUrl('//unpkg.com/three-globe/example/img/earth-blue-marble.jpg');
    this.scene.add(this.globe);
  }

private addMeteorites() {
  if (!this.meteoriteData || this.meteoriteData.length === 0) return;

  const meteorGroup = new THREE.Group();
  const meteorMaterial = new THREE.MeshStandardMaterial({
    color: 0xff6600,
    metalness: 0.3,
    roughness: 0.4,
  });

  const EARTH_RADIUS = 100;
  const HEIGHT_ABOVE = 10;
  const SCALE = 0.05;

  this.meteoriteData.forEach((meteor) => {
    const meteorGeometry = new THREE.SphereGeometry(2.5, 16, 16);
    const meteorMesh = new THREE.Mesh(meteorGeometry, meteorMaterial);

    // poziționăm meteoritul față de Soare
    const vec = new THREE.Vector3(meteor.x, meteor.z, meteor.y);
    vec.multiplyScalar(SCALE);
    vec.normalize();
    vec.multiplyScalar(EARTH_RADIUS + HEIGHT_ABOVE);

    meteorMesh.position.copy(vec);
    meteorMesh.userData = meteor;

    meteorGroup.add(meteorMesh);
  });

  this.scene.add(meteorGroup);
}
// private addClickListener() {
//   this.renderer.domElement.addEventListener('click', (event) => {
//     const mouse = new THREE.Vector2();
//     const rect = this.renderer.domElement.getBoundingClientRect();
//     mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
//     mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

//     const raycaster = new THREE.Raycaster();
//     raycaster.setFromCamera(mouse, this.camera);

//     const intersects = raycaster.intersectObjects(this.scene.children, true);

//     if (intersects.length > 0) {
//       const first = intersects[0];
//       const meteorPos = first.object.position.clone();
//       const data = first.object.userData as any;

//       if (data) {
//         this.selectedMeteorite = data;

//         // ===== Tranziție cameră =====
//         const targetPos = meteorPos.clone();
//         const startPos = this.camera.position.clone();
//         const startTarget = this.controls.target.clone();
//         const direction = new THREE.Vector3().subVectors(startPos, startTarget).normalize();
//         const endPos = targetPos.clone().add(direction.multiplyScalar(30));

//         let t = 0;
//         const duration = 0.5;
//         const animateCamera = (delta: number) => {
//           t += delta / duration;
//           if (t >= 1) t = 1;
//           this.camera.position.lerpVectors(startPos, endPos, t);
//           this.controls.target.lerpVectors(startTarget, targetPos, t);
//           this.controls.update();
//           if (t < 1) requestAnimationFrame(() => animateCamera(0.016));
//         };
//         animateCamera(0);

//         // ===== Orbita meteoritului =====
//         const oldOrbit = this.scene.getObjectByName('meteorOrbit');
//         if (oldOrbit) this.scene.remove(oldOrbit);

//         if (data.orbit && Array.isArray(data.orbit) && data.orbit.length > 0) {
//           const SCALE = 50;

//           // Creăm punctele orbitei
//           const points: THREE.Vector3[] = data.orbit.map((coord: any) => {
//             return new THREE.Vector3(coord.x * SCALE, coord.z * SCALE, coord.y * SCALE);
//           });

//           // Calculăm limitele orbitei
//           let minX = Infinity, maxX = -Infinity;
//           let minY = Infinity, maxY = -Infinity;
//           let minZ = Infinity, maxZ = -Infinity;

//           points.forEach(p => {
//             if (p.x < minX) minX = p.x;
//             if (p.x > maxX) maxX = p.x;
//             if (p.y < minY) minY = p.y;
//             if (p.y > maxY) maxY = p.y;
//             if (p.z < minZ) minZ = p.z;
//             if (p.z > maxZ) maxZ = p.z;
//           });

//           // Calculăm offset pentru a conține atât meteoritul cât și Soarele
//           const offsetX = - (minX + maxX)/2 + (meteorPos.x) / 2;
//           const offsetY = - (minY + maxY)/2 + (meteorPos.y) / 2;
//           const offsetZ = - (minZ + maxZ)/2 + (meteorPos.z) / 2;

//           // Translatare orbita
//           points.forEach(p => {
//             p.x += offsetX;
//             p.y += offsetY;
//             p.z += offsetZ;
//           });

//           // Determinăm cel mai apropiat punct de meteorit pe linia orbitei
//           let closestIndex = 0;
//           let minDist = Infinity;
//           points.forEach((p, i) => {
//             const dist = p.distanceTo(meteorPos);
//             if (dist < minDist) {
//               minDist = dist;
//               closestIndex = i;
//             }
//           });

//           // Mutăm meteoritul exact pe linia orbitei la cel mai apropiat punct
//           const closestPoint = points[closestIndex];
//           first.object.position.copy(closestPoint);

//           // Desenăm orbita
//           const orbitGeometry = new THREE.BufferGeometry().setFromPoints(points);
//           const orbitMaterial = new THREE.LineBasicMaterial({ color: 0xff0000 });
//           const orbitLine = new THREE.Line(orbitGeometry, orbitMaterial);
//           orbitLine.name = 'meteorOrbit';
//           this.scene.add(orbitLine);

//           // Indicator vizual pentru meteorit
//           const indicatorGeometry = new THREE.SphereGeometry(1.5, 12, 12);
//           const indicatorMaterial = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
//           const indicator = new THREE.Mesh(indicatorGeometry, indicatorMaterial);
//           indicator.position.copy(closestPoint);
//           indicator.name = 'meteorIndicator';

//           const oldIndicator = this.scene.getObjectByName('meteorIndicator');
//           if (oldIndicator) this.scene.remove(oldIndicator);

//           this.scene.add(indicator);
//         }
//       }
//     }
//   });
// }
private currentAnimationId: any = null; // ID-ul animației curente

private addClickListener() {
  this.renderer.domElement.addEventListener('click', (event) => {
    const mouse = new THREE.Vector2();
    const rect = this.renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, this.camera);

    const intersects = raycaster.intersectObjects(this.scene.children, true);

    if (intersects.length > 0) {
      const first = intersects[0];
      const meteorPos = first.object.position.clone();
      const data = first.object.userData as any;

      if (data) {
        this.selectedMeteorite = data;

        // Oprește animația meteoritului curent dacă există
        if (this.currentAnimationId !== null) {
          cancelAnimationFrame(this.currentAnimationId);
          this.currentAnimationId = null;
        }

        // Centrează camera
        const startTarget = this.controls.target.clone();
        const endTarget = meteorPos.clone();
        let t = 0;
        const duration = 0.5;
        const animateCamera = (delta: number) => {
          t += delta / duration;
          if (t >= 1) t = 1;
          this.controls.target.lerpVectors(startTarget, endTarget, t);
          this.controls.update();
          if (t < 1) requestAnimationFrame(() => animateCamera(0.016));
        };
        animateCamera(0);

        // Orbita meteoritului
        const oldOrbit = this.scene.getObjectByName('meteorOrbit');
        if (oldOrbit) this.scene.remove(oldOrbit);

        if (data.orbit && Array.isArray(data.orbit) && data.orbit.length > 0) {
          const SCALE = 50;
          const points: THREE.Vector3[] = data.orbit.map((coord: any) => new THREE.Vector3(coord.x*SCALE, coord.z*SCALE, coord.y*SCALE));

          // Offset pentru a centra orbita
          const offsetX = -(Math.min(...points.map(p => p.x)) + Math.max(...points.map(p => p.x)))/2 + meteorPos.x/2;
          const offsetY = -(Math.min(...points.map(p => p.y)) + Math.max(...points.map(p => p.y)))/2 + meteorPos.y/2;
          const offsetZ = -(Math.min(...points.map(p => p.z)) + Math.max(...points.map(p => p.z)))/2 + meteorPos.z/2;
          points.forEach(p => { p.x += offsetX; p.y += offsetY; p.z += offsetZ; });

          // Închidem orbita manual (adăugăm primul punct la final)
          points.push(points[0].clone());

          // Desenăm orbita ca tub portocaliu
          const curve = new THREE.CatmullRomCurve3(points, true); // closed = true
          const tubeGeometry = new THREE.TubeGeometry(curve, 200, 0.5, 8, true);
          const tubeMaterial = new THREE.MeshBasicMaterial({ color: 0x0000ff }); // albastru neon

          const tube = new THREE.Mesh(tubeGeometry, tubeMaterial);
          tube.name = 'meteorOrbit';
          this.scene.add(tube);

          // Indicator vizual
          const indicatorGeometry = new THREE.SphereGeometry(1.5, 12, 12);
          const indicatorMaterial = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
          const indicator = new THREE.Mesh(indicatorGeometry, indicatorMaterial);
          indicator.position.copy(points[0]);
          indicator.name = 'meteorIndicator';
          const oldIndicator = this.scene.getObjectByName('meteorIndicator');
          if (oldIndicator) this.scene.remove(oldIndicator);
          this.scene.add(indicator);

          // Animăm meteoritul cu viteză mai mică
          let index = 0;
          const speed = 0.4; // cât de repede trece prin puncte, mai mic = mai lent
          const animateMeteor = () => {
            index = (index + speed) % points.length;
            first.object.position.copy(points[Math.floor(index)]);
            indicator.position.copy(points[Math.floor(index)]);
            this.currentAnimationId = requestAnimationFrame(animateMeteor);
          };
          animateMeteor();
        }
      }
    }
  });
}



  private animate() {
    requestAnimationFrame(() => this.animate());
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  handleSearch() {
    this.router.navigate(['simulation'])
}

}
