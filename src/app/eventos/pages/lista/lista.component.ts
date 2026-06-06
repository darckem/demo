import { Component, OnDestroy, OnInit } from '@angular/core';
import { Reserva } from '../../interfaces/reserva.interface';
import { EventosService } from '../../services/eventos.service';
import { format } from 'date-fns';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-lista',
  templateUrl: './lista.component.html',
  styles: [``],
})
export class ListaComponent implements OnInit, OnDestroy {
  reservas: Reserva[];
  eventosSubs$: Subscription | undefined;
  constructor(private eventosService: EventosService) {
    this.reservas = [
      {
        nombre: '',
        lugar: '',
        fechaRegistro: '',
        fechaReserva: '',
        horaReserva: '',
        inicio: '',
        fin: '',
        observaciones: '',
      },
    ];
  }
  ngOnDestroy(): void {
    if (this.eventosSubs$) this.eventosSubs$.unsubscribe();
  }
  strtoDate(dateString: string): Date {
    // 2. Separamos los componentes de la fecha. Ej: "04-08-2025" -> ["04", "08", "2025"]
    const [year, month, day] = dateString.split('-').map(Number);

    // 4. Creamos la fecha. OJO: El mes en JavaScript es 0-indexado (Enero=0, Febrero=1, etc.)
    // por eso le restamos 1 al mes.
    return new Date(year, month - 1, day);
  }

  ngOnInit(): void {
    this.eventosSubs$ = this.eventosService
      .getReservas()
      .subscribe((reservas) => {
        this.reservas = reservas.sort(
          (a, b) =>
            this.strtoDate(a.fechaReserva).getDate() -
            this.strtoDate(b.fechaReserva).getDate()
        );
      });
  }

  async iniciarEvento(id: string) {
    this.eventosService.iniciarEvento(
      id,
      format(new Date(), 'dd-MM-yyyy HH:mm')
    );
  }

  async finalizarEvento(id: string) {
    this.eventosService.finalizarEvento(
      id,
      format(new Date(), 'dd-MM-yyyy HH:mm')
    );
  }
}
