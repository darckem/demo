import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NuevaComponent } from './nueva/nueva.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RondasRoutingModule } from './rondas-routing.module';
import { WebcamModule } from 'ngx-webcam';

@NgModule({
  declarations: [NuevaComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RondasRoutingModule,
    WebcamModule,
    FormsModule,
  ],
})
export class RondasModule {}
