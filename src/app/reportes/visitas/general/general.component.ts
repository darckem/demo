import { Component } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Subscription, take } from 'rxjs';
import { Visitas } from 'src/app/visitas/interfaces/visitas.interface';
import { VisitasService } from 'src/app/visitas/services/visitas.service';

import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { format } from 'date-fns';
import { environment } from 'src/environments/environment';

(<any>pdfMake).vfs = pdfFonts.pdfMake.vfs;

@Component({
  templateUrl: './general.component.html',
  styles: [],
})
export class GeneralComponent {
  visitas!: Visitas[];
  visObs!: Subscription;
  botonDesactivado = false;
  constructor(
    private visitanteService: VisitasService,
    private fb: FormBuilder
  ) {}
  busquedaForm = this.fb.group({
    buscar: [''],
  });

  cargarVisitas() {
    this.botonDesactivado = true;
    this.visitanteService
      .getVisitas()
      .pipe(take(1))
      .subscribe((visitas) => {
        this.visitas = visitas;
      });
  }

  filtrarDatos(): Visitas[] {
    if (this.busquedaForm.value.buscar === '') {
      return this.visitas;
    } else {
      return this.visitas.filter((dato) =>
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
          text: 'REPORTE GENERAL DE VISITAS',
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
                widths: ['auto', '*', '*', '*', '*', '*'],
                headerRows: 1,
                body: [
                  [
                    { text: 'N°', style: 'tableHeader' },
                    { text: 'Nombre Completo', style: 'tableHeader' },
                    // {text: 'Condominio', style: 'tableHeader'},
                    { text: 'Documento de Identidad', style: 'tableHeader' },
                    { text: 'N° de Teléfono', style: 'tableHeader' },
                    { text: 'Tipo', style: 'tableHeader' },
                    { text: 'Dirección', style: 'tableHeader' },
                  ],

                  ...this.filtrarDatos().map((visita, index) => [
                    index + 1,
                    visita.nombres + ' ' + visita.apellidos,
                    visita.documento,
                    visita.telefono,
                    visita.tipo,
                    visita.direccion == '' || visita.direccion == null
                      ? 'N/A'
                      : visita.direccion,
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
