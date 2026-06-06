import { Component, OnInit } from '@angular/core';
import { RegistroVisita } from '../../interfaces/visitas.interface';
import { VisitasService } from '../../services/visitas.service';
import { format } from 'date-fns';
import { UserService } from 'src/app/auth/services/user.service';
import { FormBuilder } from '@angular/forms';

@Component({
  templateUrl: './lista.component.html',
  styles: [],
})
export class ListaComponent implements OnInit {
  registroV!: RegistroVisita[];
  // registroVD!: RegistroVisita[];

  constructor(
    private fb: FormBuilder,
    private visitasService: VisitasService,
    private userService: UserService
  ) {
    this.registroV = [
      {
        id: '',
        color: '',
        ifvehiculo: false,
        marca: '',
        motivo: '',
        apellidos: '',
        apellidosV: '',
        documento: '',
        documentoV: '',
        guardiaI: '',
        guardiaS: '',
        ingreso: '',
        nombres: '',
        nombresV: '',
        salida: '',
        parqueo: '',
        placa: '',
        numero: 0,
        telefono: '',
        telefonoV: '',
        departamento: '',
        obs: '',
      },
    ];
    // this.registroV = this.filtrarDatosPorFechaActual()
  }
  ngOnInit(): void {
    this.visitasService.getVisitantesI().subscribe((registroV) => {
      this.registroV = registroV;
      console.log(this.registroV);
    });
    // this.visitasService.getVisitasDay().subscribe(registroVD =>{
    //   this.registroVD = registroVD;
    //   console.log('1')
    //   console.log(this.registroVD);
    //   console.log('2')
    // })
  }
  busquedaForm = this.fb.group({
    buscar: [''],
  });

  filtrarDatos(): RegistroVisita[] {
    return this.registroV.filter((dato) =>
      Object.values(dato).some(
        (value) =>
          value &&
          typeof value === 'string' &&
          value
            .toLowerCase()
            .includes(this.busquedaForm.value.buscar!.toLowerCase())
      )
    );
  }

  // filtrarDatosPorFechaActual() {
  //   // Obtener la fecha actual en el formato deseado
  //   const fechaActual = this.datePipe.transform(new Date(), 'dd/MM/yyyy HH:mm');

  //   // Filtrar los datos en base a la fecha actual y devolverlos
  //   console.log(this.registroV.filter(dato => dato.ingreso === fechaActual));
  //   return this.registroV.filter(dato => dato.ingreso === fechaActual);
  // }

  registrarSalida(id: string) {
    this.visitasService.registrarSalidaV(
      id,
      this.userService.getUser(),
      format(new Date(), 'dd-MM-yyyy HH:mm')
    );
    // const visit = this.registroV.filter(vis => vis.documento == this.registroV.forEach)
    // this.registroV.forEach()
  }
  // if (this.registroV) {
  //   // Obtener la fecha actual en el formato deseado
  //   today = new Date();
  //   const formattedToday = today.toLocaleString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  //   // Filtrar los datos por la fecha de ingreso igual a la fecha actual
  //   const filteredData = this.registroV.filter(item => item.ingreso === formattedToday);

  //   // "filteredData" ahora contiene los elementos que coinciden con la fecha actual de ingreso
  // }else{
  //   // Manejar el caso en el que "datos" es undefined o null
  //   console.error('La variable "datos" no está definida o es null.');
  // }
  // today = new Date();
  // formattedToday = this.today.toLocaleString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  // filteredData = this.registroV.filter(item => item.ingreso === this.formattedToday);
}
