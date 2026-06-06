import { Component, NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NuevaComponent } from './nueva/nueva.component';

export const routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: NuevaComponent,
      },
      {
        path: '**',
        redirectTo: '',
      },
    ],
  },
];

@NgModule({
  declarations: [],
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class NovedadesRoutingModule {}
