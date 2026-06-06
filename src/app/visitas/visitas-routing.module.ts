import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RegistroComponent } from './pages/registro/registro.component';
import { ListaComponent } from './pages/lista/lista.component';
import { InfoComponent } from './pages/info/info.component';

const routes: Routes = [
  {
    path: '',
    children:[
      {
        path: 'registro',
        component: RegistroComponent
      },
      {
        path: 'lista',
        component: ListaComponent
      },
      {
        path: 'info',
        component: InfoComponent
      },
      {
        path: '**',
        redirectTo: 'info'
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VisitasRoutingModule { }
