import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ListaComponent } from './pages/lista/lista.component';
import { RegistroComponent } from './pages/registro/registro.component';
import { EventosRoutingModule } from './eventos-routing.module';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
  declarations: [ListaComponent, RegistroComponent],
  imports: [CommonModule, EventosRoutingModule, ReactiveFormsModule],
})
export class EventosModule {}
