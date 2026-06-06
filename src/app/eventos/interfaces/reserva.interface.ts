export interface Reserva {
  id?: string;
  nombre: string;
  lugar: string;
  fechaRegistro: string;
  fechaReserva: string;
  horaReserva: string;
  inicio?: string;
  fin?: string;
  observaciones?: string;
}
