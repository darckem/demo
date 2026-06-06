export interface Paquete {
  id?: string;
  guardiaEntrega?: string;
  nombreAdministrador?: string;
  nombreRemitente: string;
  nombreDestinatario: string;
  descripcion: string;
  fechaRecepcion: string;
  departamento?: string;
  estado: string;
  numeroDestinatario?: string;
  fechaEntrega: string;
  numeroRemitente?: string;
  numeroAdministrador?: string;
  guardiaRecepcion: string;
  observaciones?: string;
}
