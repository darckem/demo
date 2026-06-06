import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MensajeriaRoutingModule } from './mensajeria-routing.module';
import { ReactiveFormsModule } from '@angular/forms';
import { ListaComponent } from './pages/lista/lista.component';
import { RegistroComponent } from './pages/registro/registro.component';
import { FiltroPipe } from './pages/lista/filtro.pipe';

@NgModule({
  declarations: [RegistroComponent, FiltroPipe, ListaComponent],
  exports: [],
  imports: [CommonModule, MensajeriaRoutingModule, ReactiveFormsModule],
})
export class MensajeriaModule {}
