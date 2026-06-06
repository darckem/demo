import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NuevaComponent } from './nueva/nueva.component';
import { NovedadesRoutingModule } from './novedades-routing.module';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
  declarations: [NuevaComponent],
  imports: [CommonModule, NovedadesRoutingModule, ReactiveFormsModule],
})
export class NovedadesModule {}
