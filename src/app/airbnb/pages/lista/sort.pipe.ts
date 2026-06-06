import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'sort'
})
export class SortPipe implements PipeTransform {



  // FUNCIONA!!!!!!
  transform(datos: any[]): any[] {
    const datosClonados = [...datos];

    // Convertir las fechas en formato "dd/MM/yyyy HH:mm" a objetos de fecha
    datosClonados.forEach(dato => {
      if (dato.ingreso) {
        const parts = dato.ingreso.split(' ');
        if (parts.length === 2) {
          const [fechaParte, horaParte] = parts;
          const [dia, mes, anio] = fechaParte.split('-');
          const [hora, minutos] = horaParte.split(':');
          dato.ingreso = new Date(parseInt(anio), parseInt(mes) - 1, parseInt(dia), parseInt(hora), parseInt(minutos));
        }
      }
    });

    // Filtrar y eliminar elementos con fechas no válidas
    const datosFiltrados = datosClonados.filter(dato => dato.ingreso instanceof Date);

    // Ordenar el arreglo por la propiedad "salida" primero si es null, y luego por "ingreso" en orden descendente
    datosFiltrados.sort((a, b) => {
      if (a.salida === null && b.salida !== null) {
        return -1; // Mover "a" al principio si "a.salida" es null y "b.salida" no es null
      } else if (a.salida !== null && b.salida === null) {
        return 1; // Mover "b" al principio si "b.salida" es null y "a.salida" no es null
      } else {
        const fechaA = new Date(a.ingreso);
        const fechaB = new Date(b.ingreso);
        return fechaB.getTime() - fechaA.getTime();
      }
    });

    // Formatear las fechas de nuevo al formato "dd/MM/yyyy HH:mm"
    datosFiltrados.forEach(dato => {
      const fecha = new Date(dato.ingreso);
      const dia = fecha.getDate().toString().padStart(2, '0');
      const mes = (fecha.getMonth() + 1).toString().padStart(2, '0');
      const anio = fecha.getFullYear();
      const hora = fecha.getHours().toString().padStart(2, '0');
      const minutos = fecha.getMinutes().toString().padStart(2, '0');
      dato.ingreso = `${dia}-${mes}-${anio} ${hora}:${minutos}`;
    });

    return datosFiltrados;
  }
  // HASTA AQUI!!!!!

  // transform(datos: any[]): any[] {
  //   const datosClonados = [...datos];

  //   // Convertir las fechas en formato "dd/MM/yyyy HH:mm" a objetos de fecha
  //   datosClonados.forEach(dato => {
  //     if (dato.ingreso) {
  //       const parts = dato.ingreso.split(' ');
  //       if (parts.length === 2) {
  //         const [fechaParte, horaParte] = parts;
  //         const [dia, mes, anio] = fechaParte.split('/');
  //         const [hora, minutos] = horaParte.split(':');
  //         dato.ingreso = new Date(parseInt(anio), parseInt(mes) - 1, parseInt(dia), parseInt(hora), parseInt(minutos));
  //       }
  //     }
  //   });

  //   // Filtrar y eliminar elementos con fechas no válidas
  //   const datosFiltrados = datosClonados.filter(dato => dato.ingreso instanceof Date);

  //   // Ordenar el arreglo por la propiedad "ingreso" como fecha
  //   datosFiltrados.sort((a, b) => {
  //     const fechaA = new Date(a.ingreso);
  //     const fechaB = new Date(b.ingreso);
  //     return fechaB.getTime() - fechaA.getTime();
  //   });

  //   // Formatear las fechas de nuevo al formato "dd/MM/yyyy HH:mm"
  //   datosFiltrados.forEach(dato => {
  //     const fecha = new Date(dato.ingreso);
  //     const dia = fecha.getDate().toString().padStart(2, '0');
  //     const mes = (fecha.getMonth() + 1).toString().padStart(2, '0');
  //     const anio = fecha.getFullYear();
  //     const hora = fecha.getHours().toString().padStart(2, '0');
  //     const minutos = fecha.getMinutes().toString().padStart(2, '0');
  //     dato.ingreso = `${dia}/${mes}/${anio} ${hora}:${minutos}`;
  //   });

  //   return datosFiltrados;
  // }
}

  // FUNCIONA
  // transform(datos: any[]): any[] {
  //   if (!datos || !Array.isArray(datos)) {
  //     console.log('aqui')
  //     return datos;
  //   }

  //   return datos.sort((a, b) => {
  //     console.log(datos)
  //     console.log('aui2')
  //     if (a.salida === null && b.salida !== null) {
  //       console.log('3')
  //       return -1; // Coloca "a" antes que "b"
  //     } else if (a.salida !== null && b.salida === null) {
  //       console.log('4')
  //       return 1; // Coloca "b" antes que "a"
  //     } else {
  //       console.log('5')
  //       return 0; // Mantén el orden actual
  //     }
  //   });
  // }

