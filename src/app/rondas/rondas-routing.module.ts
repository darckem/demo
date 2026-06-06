import { Component, NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NuevaComponent } from './nueva/nueva.component';

export const routes = [
  {
    path: '',
    children: [
      {
        path: 'nueva',
        component: NuevaComponent,
      },
      {
        path: '**',
        redirectTo: 'nueva',
      },
    ],
  },
];

@NgModule({
  declarations: [],
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RondasRoutingModule {}
