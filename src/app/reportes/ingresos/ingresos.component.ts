import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { format, isWithinInterval, parse } from 'date-fns';

import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { RegistroVisita } from 'src/app/visitas/interfaces/visitas.interface';
import { VisitasService } from 'src/app/visitas/services/visitas.service';
import { environment } from 'src/environments/environment';

(<any>pdfMake).vfs = pdfFonts.pdfMake.vfs;

@Component({
  templateUrl: './ingresos.component.html',
})
export class IngresosComponent {
  constructor(
    private fb: FormBuilder,
    private visitasService: VisitasService
  ) {}

  registro!: RegistroVisita[];
  registroF!: RegistroVisita[];
  filtrado!: RegistroVisita[];
  botonDesactivado = false;

  async cargarVisitantes(): Promise<void> {
    this.botonDesactivado = true;
    this.registro = await this.visitasService.getVisitantesUnaVez();
  }

  busquedaForm = this.fb.group({
    inicio: ['', [Validators.required]],
    fin: ['', [Validators.required]],
  });

  separarFecha(fecha: string): string {
    const date = parse(fecha, 'dd-MM-yyyy HH:mm', new Date());
    return format(date, 'dd-MM-yyyy');
  }

  filtrarPorRango(fechaInicio: string, fechaFin: string) {
    const inicio = parse(fechaInicio, 'yyyy-MM-dd', new Date());
    const fin = parse(fechaFin, 'yyyy-MM-dd', new Date());

    this.registroF = this.registro.filter((item) => {
      const fechaItem = parse(
        this.separarFecha(item.ingreso),
        'dd-MM-yyyy',
        new Date()
      );
      return isWithinInterval(fechaItem, { start: inicio, end: fin });
    });
  }

  formatFecha(fecha: string) {
    const date = new Date(fecha);
    const fechaFormateada = format(date, 'dd-MM-yyyy');
    return fechaFormateada;
  }

  parseDate(fecha: string): Date {
    const match = fecha.match(/\d+/g);
    if (match && match.length === 5) {
      const [day, month, year, hour, minute] = match.map(Number);
      return new Date(year, month - 1, day, hour, minute);
    } else {
      throw new Error('Formato de fecha inválido');
    }
  }

  // crearPdf(){}
  crearPdf() {
    let imp = [];
    if (this.registroF) {
      imp = this.registroF;
    } else {
      imp = this.registro;
    }
    console.log(imp);
    // el mas antiguo primero, para cambiar invierte a - b
    const sortedData = imp.sort(
      (a, b) =>
        this.parseDate(a.ingreso).getTime() -
        this.parseDate(b.ingreso).getTime()
    );
    console.log(sortedData);

    let fechaActual = new Date();
    let fechaFormateada = format(fechaActual, 'dd-MM-yyyy');

    // Ahora fechaFormateada es una cadena en formato 'dd-MMM-yyyy'
    // console.log(fechaFormateada);

    // Ahora fechaFormateada es una cadena en formato 'dd-MM-yyyy'
    const docDefinition: any = {
      pageSize: 'LEGAL',
      pageOrientation: 'landscape',
      background: [
        {
          alignment: 'center',
          image: 'logo',
          height: 700,
          width: 600,
          opacity: 0.05,
        },
      ],
      // header: {text:fechaFormateada},
      header: {
        columns: [
          {
            text: 'Pretoria S.R.L.',
            bold: true,
            alignment: 'left',
            margin: [70, 20, 10, 0],
          },
          {
            text: 'Reporte',
            bold: true,
            alignment: 'center',
            margin: [0, 20, 10, 0],
          },
          {
            text: fechaFormateada,
            bold: true,
            alignment: 'right',
            margin: [0, 20, 70, 0],
          },
        ],
      },
      content: [
        {
          text: 'REPORTE GENERAL DE INGRESOS',
          alignment: 'center',
          fontSize: 18,
          bold: true,
          margin: [0, 20, 0, 8],
        },
        {
          text: '\n',
        },
        {
          columns: [
            { width: 20, text: '' },
            {
              style: 'tableExample',
              table: {
                widths: [
                  'auto',
                  '*',
                  'auto',
                  '*',
                  'auto',
                  'auto',
                  'auto',
                  '*',
                  '*',
                  'auto',
                  'auto',
                ],
                headerRows: 1,
                body: [
                  [
                    { text: 'N°', style: 'tableHeader' },
                    { text: 'Nombre Completo', style: 'tableHeader' },
                    { text: 'N° de Documento', style: 'tableHeader' },
                    { text: 'Vehículo', style: 'tableHeader' },
                    { text: 'N° de Parqueo', style: 'tableHeader' },
                    { text: 'Fecha de Ingreso', style: 'tableHeader' },
                    { text: 'Fecha de Salida', style: 'tableHeader' },
                    { text: 'Motivo', style: 'tableHeader' },
                    { text: 'Visita a', style: 'tableHeader' },
                    { text: 'Departamento', style: 'tableHeader' },
                    { text: 'Observación', style: 'tableHeader' },
                  ],

                  ...sortedData.map((propietario, index) => [
                    index + 1,
                    propietario.nombresV + ' ' + propietario.apellidosV,
                    propietario.documentoV,
                    propietario.ifvehiculo
                      ? propietario.marca +
                        ' ' +
                        propietario.color +
                        ' ' +
                        propietario.placa
                      : 'N/A',
                    propietario.numero ? propietario.numero : 'N/A',
                    propietario.ingreso,
                    propietario.salida != '' ? propietario.salida : 'N/A',
                    propietario.motivo,
                    propietario.nombres + ' ' + propietario.apellidos,
                    propietario.departamento,
                    propietario.obs,
                  ]),
                ],
              },
              layout: 'lightHorizontalLines',
            },
            { width: 20, text: '' },
          ],
        },
      ],
      styles: {
        tableExample: {
          fontSize: 8,
          margin: [0, 5, 0, 15],
        },
        tableHeader: {
          bold: true,
          // fontSize: 6,
          color: 'black',
        },
      },
      footer: function (currentPage: any, pageCount: string) {
        return {
          table: {
            widths: ['*'],
            body: [
              [
                {
                  text: 'Pagina ' + currentPage + ' de ' + pageCount,
                  alignment: 'center',
                },
                // {text: 'Confidential', alignment: 'left'}
              ],
            ],
          },
          layout: 'noBorders',
        };
      },
      images: {
        logo: environment.logo,
      },
    };
    pdfMake.createPdf(docDefinition).open();
  }
}
