import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EventosService } from '../../services/eventos.service';
import { Reserva } from '../../interfaces/reserva.interface';
import { format } from 'date-fns';

@Component({
  selector: 'app-registro',
  templateUrl: './registro.component.html',
  styles: [``],
})
export class RegistroComponent {
  procesandoAccion: boolean = false;
  reserva: Reserva;
  constructor(private fb: FormBuilder, private eventoService: EventosService) {
    this.reserva = {
      nombre: '',
      lugar: '',
      fechaRegistro: '',
      fechaReserva: '',
      horaReserva: '',
      observaciones: '',
    };
  }

  reservaForm: FormGroup = this.fb.group({
    nombre: ['', Validators.required],
    lugar: ['', Validators.required],
    fechaReserva: ['', Validators.required],
    horaReserva: ['', Validators.required],
    observaciones: [''],
  });

  registrarReserva() {
    this.procesandoAccion = true;
    this.reserva = {
      fechaRegistro: format(new Date(), 'dd-MM-yyyy HH:mm'),
      inicio: '',
      fin: '',
      ...this.reservaForm.value,
    };
    console.log(this.reserva.fechaRegistro);
    this.eventoService
      .reservaEvento(this.reserva)
      .then(() => {
        console.log(`reserva realizada: ${this.reserva}`);
        this.procesandoAccion = false;
        this.reservaForm.reset();
      })
      .catch((err) => {
        console.log(err);
        this.procesandoAccion = false;
      });
  }
}
