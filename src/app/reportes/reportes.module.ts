import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReportesRoutingModule } from './reportes-routing.module';
import { GeneralComponent as propietariosG } from './propietarios/general/general.component';
import { DetalleComponent as propietariosD } from './propietarios/detalle/detalle.component';
import { GeneralComponent as residentesG } from './residentes/general/general.component';
import { DetalleComponent as residentesD } from './residentes/detalle/detalle.component';
import { GeneralComponent as visitasG } from './visitas/general/general.component';
import { DetalleComponent as visitasD } from './visitas/detalle/detalle.component';
import { GeneralComponent as airbnbG } from './airbnb/general/general.component';
import { DetalleComponent as airbnbD } from './airbnb/detalle/detalle.component';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { IngresosComponent as ingresos } from './ingresos/ingresos.component';
import { GeneralComponent } from './airbnb/general/general.component';
import { DetalleComponent } from './airbnb/detalle/detalle.component';
import { EventosComponent } from './eventos/eventos.component';
import { CorrespondenciaComponent } from './correspondencia/correspondencia.component';

@NgModule({
  declarations: [
    propietariosG,
    propietariosD,
    residentesG,
    residentesD,
    visitasG,
    visitasD,
    airbnbG,
    airbnbD,
    ingresos,
    GeneralComponent,
    DetalleComponent,
    EventosComponent,
    CorrespondenciaComponent,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ReportesRoutingModule,
    HttpClientModule,
  ],
})
export class ReportesModule {}
