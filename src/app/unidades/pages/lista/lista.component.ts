import { Component, OnInit } from '@angular/core';
import { UnidadesService } from '../../services/unidades.service';
import { Unidad } from '../../interfaces/unidades.interface';

@Component({
  templateUrl: './lista.component.html',
  styleUrls: ['./lista.component.css']
})
export class ListaComponent implements OnInit{

  unidades!: Unidad[];

  constructor(private unidadesService: UnidadesService){
    // this.unidades = [{
    //   departamento:'',
    //   nombres: '',
    //   apellidos: '',
    //   docIdentidad:'',
    //   telefono:0,
    //   correoElectronico:'',
    //   familiar:'',
    //   inquilino:false,
    //   placa:'',
    //   modelo:'',
    //   color:'',
    // }];
  }

  ngOnInit(): void {
    this.unidadesService.getUnidades().subscribe(unidades => {
      this.unidades = unidades;
      console.log(unidades);
    })
  }
}
