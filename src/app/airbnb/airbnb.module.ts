import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RegistroComponent } from './pages/registro/registro.component';
import { ListaComponent } from './pages/lista/lista.component';
import { AirbnbRoutingModule } from './airbnb-routing.module';
import { ReactiveFormsModule } from '@angular/forms';
import { WebcamModule } from 'ngx-webcam';
import { SortPipe } from './pages/lista/sort.pipe';

@NgModule({
    declarations: [
        RegistroComponent,
        ListaComponent,
        SortPipe
    ],
    exports: [
        RegistroComponent,
        ListaComponent,
    ],
    imports: [
        CommonModule,
        AirbnbRoutingModule,
        ReactiveFormsModule,
        WebcamModule,
    ]
})
export class AirbnbModule { }
