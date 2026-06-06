import { NgModule } from '@angular/core';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ListaComponent } from './pages/lista/lista.component';
import { ResidentesComponent } from './pages/residentes/residentes.component';
import { UnidadesRoutingModule } from './unidades-routing.module';
import { PropietarioComponent } from './pages/propietario/propietario.component';
import { WebcamModule } from 'ngx-webcam';



@NgModule({
  declarations: [
    ListaComponent,
    ResidentesComponent,
    PropietarioComponent
  ],
  imports: [
    CommonModule,
    UnidadesRoutingModule,
    ReactiveFormsModule,
    WebcamModule,
  ],
  exports: [
    PropietarioComponent
  ]
})
export class UnidadesModule { }
