import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { format, isWithinInterval, parse } from 'date-fns';
import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { Paquete } from 'src/app/mensajeria/interfaces/mensajeria.interface';
import { MensajeriaService } from 'src/app/mensajeria/services/mensajeria.service';
import { environment } from 'src/environments/environment';

(<any>pdfMake).vfs = pdfFonts.pdfMake.vfs;

@Component({
  templateUrl: './correspondencia.component.html',
})
export class CorrespondenciaComponent {
  constructor(
    private fb: FormBuilder,
    private correspondenciaService: MensajeriaService,
  ) {}

  botonDesactivado: boolean = false;
  correspondencia: Paquete[] = [];
  correspondenciaF!: Paquete[];

  busquedaForm = this.fb.group({
    inicio: ['', [Validators.required]],
    fin: ['', [Validators.required]],
  });

  parseDate(fecha: string): Date {
    const match = fecha.match(/\d+/g);
    if (match && match.length === 5) {
      const [day, month, year, hour, minute] = match.map(Number);
      return new Date(year, month - 1, day, hour, minute);
    } else {
      throw new Error('Formato de fecha inválido');
    }
  }

  separarFecha(fecha: string): string {
    const date = parse(fecha, 'dd-MM-yyyy HH:mm', new Date());
    return format(date, 'dd-MM-yyyy');
  }

  filtrarPorRango(fechaInicio: string, fechaFin: string) {
    const inicio = parse(fechaInicio, 'yyyy-MM-dd', new Date());
    const fin = parse(fechaFin, 'yyyy-MM-dd', new Date());
    this.correspondenciaF = this.correspondencia.filter((item) => {
      const fechaItem = parse(
        this.separarFecha(item.fechaRecepcion!),
        'dd-MM-yyyy',
        new Date(),
      );
      return isWithinInterval(fechaItem, { start: inicio, end: fin });
    });
    this.correspondenciaF = this.correspondenciaF.sort(
      (a, b) =>
        this.parseDate(b.fechaRecepcion!).getTime() -
        this.parseDate(a.fechaRecepcion!).getTime(),
    );
  }

  async cargarCorrespondencia(): Promise<void> {
    this.botonDesactivado = true;
    this.correspondencia =
      await this.correspondenciaService.getCorrespondencia();
    this.correspondencia = this.correspondencia.sort(
      (a, b) =>
        this.parseDate(b.fechaRecepcion!).getTime() -
        this.parseDate(a.fechaRecepcion!).getTime(),
    );
  }

  crearPdf() {
    let imp = [];
    if (this.correspondenciaF) {
      imp = this.correspondenciaF;
    } else {
      imp = this.correspondencia;
    }
    let fechaActual = new Date();
    let fechaFormateada = format(fechaActual, 'dd-MM-yyyy');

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
          text: 'REPORTE GENERAL DE CORRESPONDENCIA',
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
                    { text: 'Remitente', style: 'tableHeader' },
                    { text: 'Destinatario', style: 'tableHeader' },
                    { text: 'Fecha Recepción', style: 'tableHeader' },
                    { text: 'Fecha Entrega', style: 'tableHeader' },
                    { text: 'Descripción', style: 'tableHeader' },
                    { text: 'Estado', style: 'tableHeader' },
                    { text: 'Observaciones', style: 'tableHeader' },
                  ],
                  ...imp.map((evento, index) => [
                    index + 1,
                    evento.nombreRemitente,
                    evento.nombreDestinatario,
                    evento.fechaRecepcion,
                    evento.fechaEntrega,
                    evento.descripcion,
                    evento.estado,
                    evento.observaciones ?? 'N/A',
                  ]),
                ],
              },
              layout: 'lightHorizontalLines',
            },
            {
              width: 20,
              text: '',
            },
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
