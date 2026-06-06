import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({
  name: 'filtro',
})
export class FiltroPipe implements PipeTransform {

  transform(datos: any[]): any[] {
    const datosClonados = [...datos];

    // Convertir las fechas en formato "dd/MM/yyyy HH:mm" a objetos de fecha
    datosClonados.forEach(dato => {
      if (dato.fechaRecepcion) {
        const parts = dato.fechaRecepcion.split(' ');
        if (parts.length === 2) {
          const [fechaParte, horaParte] = parts;
          const [dia, mes, anio] = fechaParte.split('-');
          const [hora, minutos] = horaParte.split(':');
          dato.fechaRecepcion = new Date(parseInt(anio), parseInt(mes) - 1, parseInt(dia), parseInt(hora), parseInt(minutos));
        }
      }
    });

    // Filtrar y eliminar elementos con fechas no válidas
    const datosFiltrados = datosClonados.filter(dato => dato.fechaRecepcion instanceof Date);

    // Ordenar el arreglo por la propiedad "salida" primero si es null, y luego por "fechaRecepcion" en orden descendente
    datosFiltrados.sort((a, b) => {
      if (a.salida === null && b.salida !== null) {
        return -1; // Mover "a" al principio si "a.salida" es null y "b.salida" no es null
      } else if (a.salida !== null && b.salida === null) {
        return 1; // Mover "b" al principio si "b.salida" es null y "a.salida" no es null
      } else {
        const fechaA = new Date(a.fechaRecepcion);
        const fechaB = new Date(b.fechaRecepcion);
        return fechaB.getTime() - fechaA.getTime();
      }
    });

    // Formatear las fechas de nuevo al formato "dd/MM/yyyy HH:mm"
    datosFiltrados.forEach(dato => {
      const fecha = new Date(dato.fechaRecepcion);
      const dia = fecha.getDate().toString().padStart(2, '0');
      const mes = (fecha.getMonth() + 1).toString().padStart(2, '0');
      const anio = fecha.getFullYear();
      const hora = fecha.getHours().toString().padStart(2, '0');
      const minutos = fecha.getMinutes().toString().padStart(2, '0');
      dato.fechaRecepcion = `${dia}-${mes}-${anio} ${hora}:${minutos}`;
    });

    return datosFiltrados;
  }

}
