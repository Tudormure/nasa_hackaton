import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PlanetService {
  private apiUrl = 'http://localhost:3000';

  constructor() {}

  /** 🪐 Obține lista de planete folosind XMLHttpRequest */
  getPlanets(): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', `${this.apiUrl}/planets`, true);
      xhr.responseType = 'json';

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(xhr.response as any[]);
        } else {
          reject(`Eroare la încărcare: ${xhr.status}`);
        }
      };

      xhr.onerror = () => reject('Eroare de rețea');
      xhr.send();
    });
  }
}
