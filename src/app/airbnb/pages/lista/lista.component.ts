import { Component, OnDestroy, OnInit } from '@angular/core';
import { Airbnb } from '../../interfaces/airbnb.interface';
import { AirbnbService } from '../../services/airbnb.service';
import { format } from 'date-fns';
import { UserService } from 'src/app/auth/services/user.service';
import { UnidadesService } from 'src/app/unidades/services/unidades.service';
import { Propietario } from 'src/app/unidades/interfaces/unidades.interface';
import { Subscription } from 'rxjs';
import { FormBuilder } from '@angular/forms';

@Component({
  selector: 'app-lista',
  templateUrl: './lista.component.html',
  styles: [],
})
export class ListaComponent implements OnInit, OnDestroy {
  airbnbSubs$: Subscription | undefined;
  unidadesSubs$: Subscription | undefined;
  airbnbLista!: Airbnb[];
  propietariosLista!: Propietario[];

  constructor(
    private airbnbService: AirbnbService,
    private userService: UserService,
    private fb: FormBuilder,
    private unidadesService: UnidadesService
  ) {
    this.airbnbLista = [
      {
        departamento: '',
        nombres: '',
        apellidos: '',
        docIdentidad: '',
        telefono: '',
        correoElectronico: '',
        foto: '',
        familiar: '',
        titular: false,
        placa: '',
        marca: '',
        color: '',
        ingreso: '',
        salida: '',
        bodega: '',
        nroParqueo: '',
        observaciones: '',
        guardiaI: '',
        guardiaS: '',
      },
    ];
  }
  ngOnDestroy(): void {
    if (this.airbnbSubs$) this.airbnbSubs$.unsubscribe();
    if (this.unidadesSubs$) this.unidadesSubs$.unsubscribe();
  }
  ngOnInit(): void {
    this.airbnbSubs$ = this.airbnbService.getAirbnb().subscribe((airbnb) => {
      this.airbnbLista = airbnb;
    });
    this.unidadesSubs$ = this.unidadesService
      .getPropietarios()
      .subscribe((props) => {
        this.propietariosLista = props;
      });
  }

  busquedaForm = this.fb.group({
    buscar: [''],
  });

  filtrarDatos(): Airbnb[] {
    return this.airbnbLista.filter((dato) =>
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

  capitalizarIniciales(texto: string): string {
    return texto
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
  registrarSalida(id: string) {
    try {
      const airbnb = this.airbnbLista.filter((dept) => dept.id == id);
      const prop = this.propietariosLista.filter(
        (prop) => prop.departamento == airbnb[0].departamento
      );
      this.airbnbService.salidaAirbnb(
        id,
        this.userService.getUser(),
        format(new Date(), 'dd-MM-yyyy HH:mm')
      );
      const mensaje = `acaba de realizar su registro de *SALIDA* del air bnb el huesped: *${this.capitalizarIniciales(
        airbnb[0].nombres
      )} ${this.capitalizarIniciales(
        airbnb[0].apellidos
      )}* del departamento: *${prop[0].departamento}* en fecha: *${format(
        new Date(),
        'dd-MM-yyyy HH:mm'
      )}*`;
      const link = `https://wa.me/+591${prop[0].telefono}?text=${encodeURI(
        mensaje
      )}`;
      window.open(link, '_blank');
    } catch (error) {
      console.log(error);
    }
  }
}
