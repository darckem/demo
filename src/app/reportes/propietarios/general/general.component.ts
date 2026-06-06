import { Component } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Subscription, take } from 'rxjs';
import { Propietario } from 'src/app/unidades/interfaces/unidades.interface';
import { UnidadesService } from 'src/app/unidades/services/unidades.service';
import { format } from 'date-fns';
import { environment } from 'src/environments/environment';

import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';

(<any>pdfMake).vfs = pdfFonts.pdfMake.vfs;

@Component({
  templateUrl: './general.component.html',
  styles: [],
})
export class GeneralComponent {
  propietarios!: Propietario[];

  propSubs!: Subscription;
  botonDesactivado = false;

  constructor(
    private unidadesService: UnidadesService,
    private fb: FormBuilder
  ) {}

  busquedaForm = this.fb.group({
    buscar: [''],
  });

  cargarPropietarios(): void {
    this.botonDesactivado = true;
    this.unidadesService
      .getPropietarios()
      .pipe(take(1)) // se auto-desuscribe después de un valor
      .subscribe((propietarios) => {
        this.propietarios = propietarios;
        console.log(this.propietarios);
      });
  }

  filtrarDatos(): Propietario[] {
    if (this.busquedaForm.value.buscar === '') {
      return this.propietarios;
    } else {
      return this.propietarios.filter((dato) =>
        Object.values(dato).some(
          (value) =>
            value &&
            typeof value === 'string' &&
            value
              .toLowerCase()
              .includes(this.busquedaForm.value.buscar!.toLowerCase())
        )
      );
    }
  }

  formatFecha(fecha: string) {
    console.log(fecha);
    const date = new Date(fecha);
    console.log(date);
    const fechaFormateada = format(date, 'dd-MM-yyyy');
    console.log(fechaFormateada);
    return fechaFormateada;
  }

  crearPdf() {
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
          text: 'REPORTE GENERAL DE PROPIETARIOS',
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
                  'auto',
                  'auto',
                  'auto',
                  'auto',
                  'auto',
                  'auto',
                  '*',
                ],
                headerRows: 1,
                body: [
                  [
                    { text: 'N°', style: 'tableHeader' },
                    { text: 'Nombre Completo', style: 'tableHeader' },
                    { text: 'Fecha de ingreso', style: 'tableHeader' },
                    { text: 'Fecha de salida', style: 'tableHeader' },
                    { text: 'Condominio', style: 'tableHeader' },
                    { text: 'Departamento', style: 'tableHeader' },
                    { text: 'N° de parqueo', style: 'tableHeader' },
                    { text: 'Vehículo', style: 'tableHeader' },
                    { text: 'N° de bodega', style: 'tableHeader' },
                    { text: 'Observaciones', style: 'tableHeader' },
                  ],

                  ...this.filtrarDatos().map((propietario, index) => [
                    index + 1,
                    propietario.nombres + ' ' + propietario.apellidos,
                    // propietario.apellidos,
                    this.formatFecha(propietario.fechaIngreso),
                    propietario.fechaSalida
                      ? this.formatFecha(propietario.fechaSalida)
                      : 'N/A',
                    propietario.edificio,
                    propietario.departamento,
                    propietario.numeroParqueo ?? 'N/A',
                    propietario.ifvehiculo
                      ? propietario.marca +
                        ' ' +
                        propietario.color +
                        ' ' +
                        propietario.placa
                      : 'N/A',
                    propietario.bodega ?? 'N/A',
                    propietario.observaciones ?? 'N/A',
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
