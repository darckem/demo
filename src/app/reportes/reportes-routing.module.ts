import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GeneralComponent as propietariosG } from './propietarios/general/general.component';
import { DetalleComponent as propietariosD } from './propietarios/detalle/detalle.component';
import { GeneralComponent as residentesG } from './residentes/general/general.component';
import { DetalleComponent as residentesD } from './residentes/detalle/detalle.component';
import { GeneralComponent as visitasG } from './visitas/general/general.component';
import { DetalleComponent as visitasD } from './visitas/detalle/detalle.component';
import { GeneralComponent as airbnbG } from './airbnb/general/general.component';
import { DetalleComponent as airbnbD } from './airbnb/detalle/detalle.component';
import { IngresosComponent } from './ingresos/ingresos.component';
import { EventosComponent } from './eventos/eventos.component';
import { CorrespondenciaComponent } from './correspondencia/correspondencia.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'propietarios/general',
        component: propietariosG,
      },
      {
        path: 'propietarios/detalle',
        component: propietariosD,
      },
      {
        path: 'residentes/general',
        component: residentesG,
      },
      {
        path: 'residentes/detalle',
        component: residentesD,
      },
      {
        path: 'visitas/general',
        component: visitasG,
      },
      {
        path: 'visitas/detalle',
        component: visitasD,
      },
      {
        path: 'airbnb/general',
        component: airbnbG,
      },
      {
        path: 'airbnb/detalle',
        component: airbnbD,
      },
      {
        path: 'ingresos',
        component: IngresosComponent,
      },
      {
        path: 'eventos',
        component: EventosComponent,
      },
      {
        path: 'correspondencia',
        component: CorrespondenciaComponent,
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReportesRoutingModule {}
