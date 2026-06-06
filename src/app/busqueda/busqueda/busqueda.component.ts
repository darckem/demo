import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { BusquedaService } from '../busqueda.service';
import {
  Propietario,
  Unidad,
} from 'src/app/unidades/interfaces/unidades.interface';
import { Airbnb } from 'src/app/airbnb/interfaces/airbnb.interface';
import { RegistroVisita } from 'src/app/visitas/interfaces/visitas.interface';
import { format, parse } from 'date-fns';

@Component({
  selector: 'app-busqueda',
  templateUrl: './busqueda.component.html',
  styles: [],
})
export class BusquedaComponent {
  constructor(
    private fb: FormBuilder,
    private busquedaService: BusquedaService
  ) {}

  busquedaForm = this.fb.group({
    valor: ['', [Validators.required]],
  });
  prop!: Propietario[];
  res!: Unidad[];
  airBnb!: Airbnb[];
  ingresos!: RegistroVisita[];
  llave: string = 'nombres';

  ifTitular(inquilino: boolean, titular: boolean): string {
    if (!inquilino) {
      return 'Residente';
    } else if (titular) {
      return 'Inquilino titular';
    } else {
      return 'Inquilino';
    }
  }

  fechaFormat(fecha: string) {
    const date = parse(fecha, 'dd-MM-yyyy', new Date());
    return format(date, 'yyyy-MM-dd');
  }

  async buscar() {
    console.log('entra buscar');
    console.log(this.llave);
    const valor = this.busquedaForm.get('valor')!.value!;
    const fechaBusqueda =
      this.llave === 'fecha' ? this.fechaFormat(valor) : valor;

    try {
      this.prop = await this.busquedaService.getPropietarios(
        this.llave === 'fecha' ? 'fechaIngreso' : this.llave,
        fechaBusqueda
      );
      console.log('Propietarios:', this.prop);

      this.res = await this.busquedaService.getResidentes(
        this.llave === 'fecha' ? 'fechaIngreso' : this.llave,
        fechaBusqueda
      );
      console.log('Residentes:', this.res);

      this.airBnb = await this.busquedaService.getAirBnb(
        this.llave === 'fecha' ? 'ingreso' : this.llave,
        valor
      );
      console.log('AirBnb:', this.airBnb);

      this.ingresos = await this.busquedaService.getIngresos(
        this.llave === 'fecha' ? 'ingreso' : this.llave,
        valor
      );
      console.log('Ingresos:', this.ingresos);
    } catch (error) {
      console.error('Error en la búsqueda:', error);
    }
  }
}

// Ingresos dd-MM-yyyy HH:mm

// Airbnb dd-MM-yyyy HH:mm

// Residentes yyyy-MM-dd

// Propietarios yyyy-MM-dd
