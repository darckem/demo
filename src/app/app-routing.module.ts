import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ErrorPageComponent } from './shared/error-page/error-page.component';
import { canActivate, redirectUnauthorizedTo } from '@angular/fire/auth-guard';

const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'visitas',
  },
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.module').then((m) => m.AuthModule),
  },
  {
    path: 'airbnb',
    loadChildren: () =>
      import('./airbnb/airbnb.module').then((m) => m.AirbnbModule),
    ...canActivate(() => redirectUnauthorizedTo(['/auth'])),
  },
  {
    path: 'unidades',
    loadChildren: () =>
      import('./unidades/unidades.module').then((m) => m.UnidadesModule),
    ...canActivate(() => redirectUnauthorizedTo(['/auth'])),
  },
  {
    path: 'visitas',
    loadChildren: () =>
      import('./visitas/visitas.module').then((m) => m.VisitasModule),
    ...canActivate(() => redirectUnauthorizedTo(['/auth'])),
  },
  {
    path: 'reportes',
    loadChildren: () =>
      import('./reportes/reportes.module').then((m) => m.ReportesModule),
    ...canActivate(() => redirectUnauthorizedTo(['/auth'])),
  },
  {
    path: 'mensajeria',
    loadChildren: () =>
      import('./mensajeria/mensajeria.module').then((m) => m.MensajeriaModule),
    ...canActivate(() => redirectUnauthorizedTo(['/auth'])),
  },
  {
    path: 'reservas',
    loadChildren: () =>
      import('./eventos/eventos.module').then((m) => m.EventosModule),
    ...canActivate(() => redirectUnauthorizedTo(['/auth'])),
  },
  {
    path: 'busqueda',
    loadChildren: () =>
      import('./busqueda/busqueda.module').then((m) => m.BusquedaModule),
    ...canActivate(() => redirectUnauthorizedTo(['/auth'])),
  },
  {
    path: 'rondas',
    loadChildren: () =>
      import('./rondas/rondas.module').then((m) => m.RondasModule),
    ...canActivate(() => redirectUnauthorizedTo(['/auth'])),
  },
  {
    path: 'novedades',
    loadChildren: () =>
      import('./novedades/novedades.module').then((m) => m.NovedadesModule),
    ...canActivate(() => redirectUnauthorizedTo(['/auth'])),
  },
  {
    path: '404',
    component: ErrorPageComponent,
  },
  {
    path: '**',
    redirectTo: '404',
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
