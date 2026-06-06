import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { VisitasRoutingModule } from './visitas-routing.module';
import { RegistroComponent } from './pages/registro/registro.component';
import { ListaComponent } from './pages/lista/lista.component';
import { ReactiveFormsModule } from '@angular/forms';
import { InfoComponent } from './pages/info/info.component';
import { SortPipe } from './pages/lista/sort.pipe';
import { WebcamModule } from 'ngx-webcam';


@NgModule({
  declarations: [
    RegistroComponent,
    ListaComponent,
    InfoComponent,
    SortPipe
  ],
  imports: [
    CommonModule,
    VisitasRoutingModule,
    ReactiveFormsModule,
    WebcamModule
  ],
  exports: [
    RegistroComponent,
    ListaComponent,
    InfoComponent,
    SortPipe
  ]
})
export class VisitasModule { }
