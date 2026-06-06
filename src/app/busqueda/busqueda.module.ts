import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BusquedaComponent } from './busqueda/busqueda.component';
import { BusquedaRoutingModule } from './busqueda-routing.module';
import { ReactiveFormsModule } from '@angular/forms';
import { VisitasModule } from '../visitas/visitas.module';

@NgModule({
  declarations: [BusquedaComponent],
  imports: [
    CommonModule,
    BusquedaRoutingModule,
    ReactiveFormsModule,
    VisitasModule,
  ],
})
export class BusquedaModule {}
