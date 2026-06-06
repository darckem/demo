import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Unidad } from 'src/app/unidades/interfaces/unidades.interface';
import { UnidadesService } from 'src/app/unidades/services/unidades.service';
import { environment } from 'src/environments/environment';

import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { format } from 'date-fns';

(<any>pdfMake).vfs = pdfFonts.pdfMake.vfs;

@Component({
  templateUrl: './general.component.html',
  styles: [],
})
export class GeneralComponent implements OnInit {
  residentes!: Unidad[];

  constructor(
    private unidadesService: UnidadesService,
    private fb: FormBuilder
  ) {}
  async ngOnInit() {
    this.residentes = await this.unidadesService.getUnidadesSolo();
  }

  busquedaForm = this.fb.group({
    buscar: [''],
  });

  filtrarDatos(): Unidad[] {
    if (this.busquedaForm.value.buscar === '') {
      return this.residentes;
    } else {
      return this.residentes.filter((dato) =>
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

  ifTitular(inquilino: boolean, titular: boolean): string {
    if (!inquilino) {
      return 'Residente';
    } else if (titular) {
      return 'Inquilino titular';
    } else {
      return 'Inquilino';
    }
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
          text: 'REPORTE GENERAL DE RESIDENTES',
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
                    { text: 'Tipo', style: 'tableHeader' },
                    { text: 'Fecha de ingreso', style: 'tableHeader' },
                    { text: 'Fecha de salida', style: 'tableHeader' },
                    { text: 'Departamento', style: 'tableHeader' },
                    { text: 'N° de Parqueo', style: 'tableHeader' },
                    { text: 'Vehículo', style: 'tableHeader' },
                    { text: 'N° de Bodega', style: 'tableHeader' },
                    { text: 'Observaciones', style: 'tableHeader' },
                  ],

                  ...this.filtrarDatos().map((residente, index) => [
                    index + 1,
                    residente.nombres + ' ' + residente.apellidos,
                    residente.inquilino
                      ? `Inquilino ${residente.titular ? ' Titular' : ''}`
                      : 'Residente',
                    // residente.apellidos,
                    this.formatFecha(residente.fechaIngreso),
                    residente.fechaSalida
                      ? this.formatFecha(residente.fechaSalida)
                      : 'N/A',
                    // residente.edificio,
                    residente.departamento,
                    residente.nroParqueo ?? 'N/A',
                    residente.ifvehiculo
                      ? residente.marca +
                        ' ' +
                        residente.color +
                        ' ' +
                        residente.placa
                      : 'N/A',
                    residente.bodega ?? 'N/A',
                    residente.observaciones ?? 'N/A',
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
