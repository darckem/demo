export interface Airbnb {
    id?: string;
    departamento: string;
    nombres: string;
    apellidos: string;
    docIdentidad: string;
    telefono: string;
    correoElectronico: string;
    foto:string;
    familiar:string;
    // inquilino:boolean;
    titular:boolean;
    ifvehiculo?:boolean,
    placa:string;
    marca:string;
    color:string;
    ingreso:string;
    salida:string;
    bodega:string;
    nroParqueo:string;
    observaciones:string;   
    guardiaI:string,
    guardiaS:string, 
}