export interface Unidad {
  id?: string;
  departamento: string;
  nombres: string;
  apellidos: string;
  docIdentidad: string;
  telefono: string;
  correoElectronico: string;
  foto?: string;
  familiar: string;
  inquilino: boolean;
  titular: boolean;
  ifvehiculo?: boolean;
  placa: string;
  marca: string;
  color: string;
  fechaIngreso: string;
  fechaSalida: string;
  bodega: string;
  nroParqueo: string;
  observaciones: string;
}

export interface Propietario {
  id?: string;
  edificio: string;
  departamento: string;
  nombres: string;
  apellidos: string;
  doc: string;
  telefono: string;
  ifvehiculo?: boolean;
  correo: string;
  extension: string;
  numeroParqueo: string;
  marca: string;
  placa: string;
  foto?: string;
  color: string;
  fechaIngreso: string;
  fechaSalida: string;
  bodega: string;
  observaciones: string;
}

export interface Parqueo {
  numeroParqueo: number;
  propietario: string;
  alquilado: string;
  estado: boolean;
}

export interface FiltroPUA {
  id: string;
  nombres: string;
  apellidos: string;
  departamento: string;
  ci: string;
  telefono: string;
  salida: string;
}
