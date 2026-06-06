import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListaComponent } from './pages/lista/lista.component';
import { RegistroComponent } from './pages/registro/registro.component';


export const routes: Routes = [
  {
    path: '',
    children:[
      {
        path: 'lista',
        component: ListaComponent
      },
      {
        path: 'registro',
        component: RegistroComponent
      },
      // {
      //   path: 'residentes',
      //   component: ResidentesComponent
      // },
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
export class MensajeriaRoutingModule { }
