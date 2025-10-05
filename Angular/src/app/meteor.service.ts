import { Injectable } from '@angular/core';

export interface Meteorite {
  id: string;
  name: string;
  x: number;
  y: number;
  z: number;
  mass: number | null;
  velocity: number | null;
  orbit?: { t: number; x: number; y: number; z: number }[];
}

@Injectable({
  providedIn: 'root'
})
export class MeteorService {

  private apiUrl = 'http://localhost:3000'; // backendul tău Express

  constructor() {}

  /** 🚀 Obține lista de meteoriți folosind XMLHttpRequest */
  getMeteorites(): Promise<Meteorite[]> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', this.apiUrl+'/meteors', true);
      xhr.responseType = 'json';

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(xhr.response as Meteorite[]);
        } else {
          reject(`Eroare la încărcare: ${xhr.status}`);
        }
      };

      xhr.onerror = () => reject('Eroare de rețea');
      xhr.send();
    });
  }
  /// de aici poti face tu
  
}
