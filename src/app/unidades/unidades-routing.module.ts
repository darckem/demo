import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListaComponent } from './pages/lista/lista.component';
import { ResidentesComponent } from './pages/residentes/residentes.component';
import { PropietarioComponent } from './pages/propietario/propietario.component';

export const routes: Routes = [
  {
    path: '',
    children:[
      {
        path: 'lista',
        component: ListaComponent
      },
      {
        path: 'propietario',
        component: PropietarioComponent
      },
      {
        path: 'residentes',
        component: ResidentesComponent
      },
      {
        path: '**',
        redirectTo: 'lista'
      }
    ]
  }
]


@NgModule({
  declarations: [],
  imports: [
    RouterModule.forChild( routes )
  ],
  exports: [
    RouterModule
  ]
})
export class UnidadesRoutingModule { }
