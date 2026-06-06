import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { format, isWithinInterval, parse } from 'date-fns';
import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { Reserva } from 'src/app/eventos/interfaces/reserva.interface';
import { EventosService } from 'src/app/eventos/services/eventos.service';
import { environment } from 'src/environments/environment';

(<any>pdfMake).vfs = pdfFonts.pdfMake.vfs;

@Component({
  templateUrl: './eventos.component.html',
})
export class EventosComponent {
  constructor(
    private fb: FormBuilder,
    private eventosService: EventosService,
  ) {}

  botonDesactivado = false;
  eventos: Reserva[] = [];
  eventosF!: Reserva[];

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

  async cargarEventos(): Promise<void> {
    this.botonDesactivado = true;
    this.eventos = await this.eventosService.getEventos();
    this.eventos = this.eventos.sort(
      (a, b) =>
        this.parseDate(b.inicio!).getTime() -
        this.parseDate(a.inicio!).getTime(),
    );
    console.log(this.eventos);
  }

  separarFecha(fecha: string): string {
    const date = parse(fecha, 'dd-MM-yyyy HH:mm', new Date());
    return format(date, 'dd-MM-yyyy');
  }

  filtrarPorRango(fechaInicio: string, fechaFin: string) {
    const inicio = parse(fechaInicio, 'yyyy-MM-dd', new Date());
    const fin = parse(fechaFin, 'yyyy-MM-dd', new Date());
    this.eventosF = this.eventos.filter((item) => {
      const fechaItem = parse(
        this.separarFecha(item.inicio!),
        'dd-MM-yyyy',
        new Date(),
      );
      return isWithinInterval(fechaItem, { start: inicio, end: fin });
    });
    this.eventosF = this.eventosF.sort(
      (a, b) =>
        this.parseDate(b.inicio!).getTime() -
        this.parseDate(a.inicio!).getTime(),
    );
  }

  crearPdf() {
    let imp = [];
    if (this.eventosF) {
      imp = this.eventosF;
    } else {
      imp = this.eventos;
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
          text: 'REPORTE GENERAL DE EVENTOS',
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
                widths: ['auto', 'auto', 'auto', 'auto', 'auto', '*'],
                headerRows: 1,
                body: [
                  [
                    { text: 'N°', style: 'tableHeader' },
                    { text: 'Fecha Inicio', style: 'tableHeader' },
                    { text: 'Fecha Fin', style: 'tableHeader' },
                    { text: 'Lugar', style: 'tableHeader' },
                    { text: 'Nombre', style: 'tableHeader' },
                    { text: 'Observaciones', style: 'tableHeader' },
                  ],
                  ...imp.map((evento, index) => [
                    index + 1,
                    evento.inicio,
                    evento.fin,
                    evento.lugar,
                    evento.nombre,
                    evento.observaciones,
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
