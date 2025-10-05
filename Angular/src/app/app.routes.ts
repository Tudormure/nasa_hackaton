import { Routes } from '@angular/router';
import { MainPageComponent } from './mainPage/mainPage.component';
import { SimulationComponent } from './simulation/simulation.component';

export const routes: Routes = [  {path: '', component:MainPageComponent, pathMatch:"full"}, {path: 'simulation', component:SimulationComponent}]
