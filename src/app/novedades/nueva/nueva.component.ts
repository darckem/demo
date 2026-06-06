import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NovedadesService } from '../services/novedades.service';
import { UserService } from 'src/app/auth/services/user.service';
import { Novedades } from '../interfaces/novedades';
import { format } from 'date-fns';

import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { PageSize } from 'pdfmake/interfaces';
import { environment } from 'src/environments/environment';
import { Subscription } from 'rxjs';

(<any>pdfMake).vfs = pdfFonts.pdfMake.vfs;

declare var window: any;

@Component({
  selector: 'app-nueva',
  templateUrl: './nueva.component.html',
  styles: [],
})
export class NuevaComponent implements OnInit, OnDestroy {
  novedad: Novedades;
  ver: Novedades | undefined;
  lista: Novedades[];
  formModal: any;
  formModalContinuar: any;
  public procesandoAccion: boolean = false;
  private novedadesSubscription: Subscription | undefined;

  constructor(
    private fb: FormBuilder,
    private novedadesService: NovedadesService,
    private userService: UserService
  ) {
    this.novedad = {
      asunto: '',
      lugar: '',
      antecedentes: '',
      problema: '',
      solucion: '',
      fechaInicio: '',
      guardiaInicio: '',
      estado: false,
    };
    this.lista = [
      {
        asunto: '',
        lugar: '',
        antecedentes: '',
        problema: '',
        solucion: '',
        fechaInicio: '',
        guardiaInicio: '',
        estado: false,
      },
    ];
  }
  ngOnDestroy(): void {
    if (this.novedadesSubscription) this.novedadesSubscription.unsubscribe();
  }

  strtoDate(dateString: string): Date {
    // 1. Separamos la fecha y la hora. Ej: "04-08-2025 04:05" -> ["04-08-2025", "04:05"]
    const [datePart, timePart] = dateString.split(' ');

    // 2. Separamos los componentes de la fecha. Ej: "04-08-2025" -> ["04", "08", "2025"]
    const [day, month, year] = datePart.split('-').map(Number);

    // 3. Separamos los componentes de la hora. Ej: "04:05" -> ["04", "05"]
    const [hours, minutes] = timePart.split(':').map(Number);

    // 4. Creamos la fecha. OJO: El mes en JavaScript es 0-indexado (Enero=0, Febrero=1, etc.)
    // por eso le restamos 1 al mes.
    return new Date(year, month - 1, day, hours, minutes);
  }
  ngOnInit(): void {
    this.novedadesSubscription = this.novedadesService
      .listarEventos()
      .subscribe((lista) => {
        console.log(lista);
        this.lista = lista.sort(
          (a, b) =>
            this.strtoDate(b.fechaInicio).getTime() -
            this.strtoDate(a.fechaInicio).getTime()
        );
        console.log(this.lista);
      });
    this.formModal = new window.bootstrap.Modal(
      document.getElementById('staticBackdrop')
    );
    this.formModalContinuar = new window.bootstrap.Modal(
      document.getElementById('continuar')
    );
  }

  formNovedad: FormGroup = this.fb.group({
    lugar: [{ value: '', disabled: false }, [Validators.required]],
    asunto: [{ value: '', disabled: false }, [Validators.required]],
    antecedentes: [{ value: '', disabled: false }, [Validators.required]],
    problema: [{ value: '', disabled: false }, [Validators.required]],
    solucion: [{ value: '', disabled: false }],
  });

  registrarNovedad() {
    this.procesandoAccion = true;
    try {
      console.log('tap');
      this.novedad = {
        lugar: this.formNovedad.value.lugar,
        asunto: this.formNovedad.value.asunto,
        antecedentes: this.formNovedad.value.antecedentes,
        problema: this.formNovedad.value.problema,
        solucion: this.formNovedad.value.solucion,
        fechaInicio: format(new Date(), 'dd-MM-yyyy HH:mm'),
        guardiaInicio: this.userService.getUser(),
        estado: false,
      };
      this.novedadesService.nuevoEvento(this.novedad);
      this.procesandoAccion = false;
      this.formModal.hide();
    } catch (err) {
      this.procesandoAccion = false;
      console.log('error: ');
      console.log(err);
    }
  }

  finalizar(id: string) {
    console.log(id);
    try {
      this.novedadesService.finalizarEvento(id, this.userService.getUser());
    } catch (error) {
      console.log(error);
    }
  }

  continuar(novedad: Novedades) {
    let sol = novedad.solucion + '\n';
    try {
      this.novedadesService.modificarEvento(
        novedad.id!,
        sol + this.formNovedad.value.solucion
      );
      this.formNovedad.reset({
        lugar: { value: '', disabled: false },
        asunto: { value: '', disabled: false },
        antecedentes: { value: '', disabled: false },
        problema: { value: '', disabled: false },
        solucion: { value: '', disabled: false },
      });
      this.formModalContinuar.hide();
    } catch (error) {
      console.log(error);
    }
  }

  reset() {
    this.formNovedad.reset({
      lugar: { value: '', disabled: false },
      asunto: { value: '', disabled: false },
      antecedentes: { value: '', disabled: false },
      problema: { value: '', disabled: false },
      solucion: { value: '', disabled: false },
    });
  }

  modalVer(novedad: Novedades) {
    this.formNovedad.get('asunto')?.disable();
    this.formNovedad.get('lugar')?.disable();
    this.formNovedad.get('antecedentes')?.disable();
    this.formNovedad.get('problema')?.disable();
    this.formNovedad.get('solucion')?.disable();
    this.formNovedad.patchValue({
      asunto: novedad.asunto,
      lugar: novedad.lugar,
      antecedentes: novedad.antecedentes,
      problema: novedad.problema,
      solucion: novedad.solucion,
    });
  }
  modalContinuar(novedad: Novedades) {
    this.formNovedad.get('asunto')?.disable();
    this.formNovedad.get('lugar')?.disable();
    this.formNovedad.get('antecedentes')?.disable();
    this.formNovedad.get('problema')?.disable();
    this.formNovedad.get('solucion')?.enable();
    this.formNovedad.patchValue({
      asunto: novedad.asunto,
      lugar: novedad.lugar,
      antecedentes: novedad.antecedentes,
      problema: novedad.problema,
      solucion: '',
    });
    this.formModalContinuar.show();
    this.novedad = novedad;
  }

  imprimir(novedad: Novedades) {
    let fechaActual = new Date();
    let fechaFormateada = format(fechaActual, 'dd-MM-yyyy');
    const docDefinition: any = {
      pageMargins: [40, 100, 40, 40],
      pageSize: 'LETTER' as PageSize,
      background: {
        alignment: 'center' as const,
        image: 'logo',
        height: 700,
        width: 600,
        opacity: 0.05,
      },
      header: {
        columns: [
          {
            image: 'logo',
            width: 70,
            height: 70,
            alignment: 'left',
            margin: [70, 20, 10, 0],
          },
          {
            text: [
              { text: 'Santa Cruz de la Sierra ' }, // Parte fija
              { text: fechaFormateada }, // Usando tu variable para "DE"
            ],
            bold: true,
            // fontSize: 10,
            alignment: 'right',
            margin: [0, 20, 70, 0],
          },
        ],
      },
      styles: {
        header: {
          fontSize: 16,
          bold: true,
        },
        texto: {
          alignment: 'justify',
        },
        ng: {
          bold: true,
        },
      },
      footer: function (currentPage: number, pageCount: number) {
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
      content: [
        {
          text: 'INFORME',
          style: 'header',
          alignment: 'center',
          margin: [0, 30, 0, 20],
        },
        {
          stack: [
            {
              columns: [
                {
                  width: '30%',
                  text: 'DE: ',
                  bold: true,
                  margin: [100, 0, 0, 5],
                },
                {
                  width: '*',
                  text: 'SEGURIDAD PRIVADA PRETORIA S.R.L.',
                },
              ],
            },
            { text: '\n' },
            {
              columns: [
                {
                  width: '30%',
                  text: 'A: ',
                  bold: true,
                  margin: [100, 0, 0, 5],
                },
                {
                  width: '*',
                  text: 'DIRECTORIO\n' + environment.nombreCondominio,
                },
              ],
            },
            { text: '\n' },
            {
              columns: [
                {
                  width: '30%',
                  text: 'CC: ',
                  bold: true,
                  margin: [100, 0, 0, 5],
                },
                {
                  width: '*',
                  text:
                    environment.nombreAdministrador +
                    '\n' +
                    environment.nombreCondominio,
                },
              ],
            },
            { text: '\n' },
            {
              columns: [
                {
                  width: '30%',
                  text: 'ASUNTO: ',
                  bold: true,
                  margin: [100, 0, 0, 5],
                },
                {
                  width: '*',
                  text: novedad.asunto,
                },
              ],
            },
          ],
        },
        {
          text: '',
          margin: [0, 10],
        },
        // ...pages,
        {
          stack: [
            {
              ol: [{ text: 'LUGAR.', counter: 1, style: 'ng' }],
            },
            {
              text: novedad.lugar,
              style: 'texto',
            },
          ],
        },
        {
          text: '\n',
        },
        {
          stack: [
            {
              ol: [{ text: 'ANTECEDENTES.', counter: 2, style: 'ng' }],
            },
            {
              text: novedad.antecedentes,
              style: 'texto',
            },
          ],
        },
        {
          text: '\n',
        },
        {
          stack: [
            {
              ol: [{ text: 'PROBLEMA.', counter: 3, style: 'ng' }],
            },
            {
              text: novedad.problema,
              style: 'texto',
            },
          ],
        },
        {
          text: '\n',
        },
        {
          stack: [
            {
              ol: [
                { text: 'SOLUCIÓN.', counter: 4, style: 'ng' },
                {
                  ul: novedad
                    .solucion!.split('\n')
                    .filter((line) => line.trim() !== '')
                    .map((line) => ({
                      text: line,
                      style: 'texto',
                    })),
                },
              ],
            },
          ],
        },
        {
          text: '\n',
        },
        {
          text: '',
          margin: [0, 15],
        },
        {
          columns: [
            {
              width: '50%',
              stack: [
                {
                  canvas: [
                    {
                      type: 'line',
                      x1: 60,
                      y1: 0,
                      x2: 200,
                      y2: 0,
                      lineWidth: 1,
                    },
                  ],
                },
                {
                  text: environment.nombreCondominio,
                  alignment: 'center',
                  margin: [0, 0, 0, 0],
                },
                {
                  text: 'ADMINISTRACION',
                  alignment: 'center',
                  fontSize: 9,
                  color: 'gray',
                },
              ],
            },
            {
              width: '50%',
              stack: [
                {
                  canvas: [
                    {
                      type: 'line',
                      x1: 60,
                      y1: 0,
                      x2: 200,
                      y2: 0,
                      lineWidth: 1,
                    },
                  ],
                },
                {
                  text: 'SUPERVISOR',
                  alignment: 'center',
                  margin: [0, 0, 0, 0],
                },
                {
                  text: 'SEGURIDAD PRIVADA PRETORIA SRL',
                  alignment: 'center',
                  fontSize: 9,
                  color: 'gray',
                },
              ],
            },
          ],
          margin: [0, 40, 0, 0],
        },
      ],
    };

    // const nombre = format(new Date(novedad.fechaInicio), 'dd-MM-yyyy HH-mm');
    pdfMake
      .createPdf(docDefinition)
      .download(`${novedad.fechaInicio} ${novedad.asunto}.pdf`); //.download('archivo.pdf')
  }
}
