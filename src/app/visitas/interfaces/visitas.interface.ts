export interface Visitas {
  id?: string;
  documento: string;
  apellidos: string;
  nombres: string;
  foto: string;
  telefono: string;
  tipo: string;
  direccion?: string;
}

export interface RegistroVisita {
  id: string;
  nombresV: string;
  apellidosV: string;
  documentoV: string;
  telefonoV: string;
  ingreso: string;
  salida: string;
  guardiaI: string;
  guardiaS: string;
  nombres: string;
  ifvehiculo: boolean;
  apellidos: string;
  documento: string;
  marca: string;
  color: string;
  motivo: string;
  telefono: string;
  departamento: string;
  placa: string;
  parqueo: string;
  numero: number;
  obs: string;
}

//cambiar piso por dep ext

// motivo
