import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { format } from 'date-fns';

import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { UserService } from 'src/app/auth/services/user.service';
import { Visitas } from 'src/app/visitas/interfaces/visitas.interface';
import { VisitasService } from 'src/app/visitas/services/visitas.service';
import { environment } from 'src/environments/environment';

(<any>pdfMake).vfs = pdfFonts.pdfMake.vfs;

@Component({
  templateUrl: './detalle.component.html',
  styles: [],
})
export class DetalleComponent implements OnInit {
  visitantes!: Visitas[];
  visita: Visitas;
  user: string;
  modificando: boolean;

  selectedImage!: string | ArrayBuffer | null;
  base64Image: string = '';
  public procesandoAccion: boolean = false;
  file: File | undefined;

  onFileSelected(event: any) {
    this.file = event.target.files[0];
    if (this.file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        console.log(e.target.result);
        this.base64Image = e.target.result;
      };
      reader.readAsDataURL(this.file);
    }
  }

  ngOnInit(): void {
    this.user = this.userService.getUser();
    console.log(this.user);
    // this.visitasService.getVisitas().subscribe((v) => (this.visitantes = v));
  }

  constructor(
    private userService: UserService,
    private visitasService: VisitasService,
    private fb: FormBuilder
  ) {
    this.user = '';
    this.modificando = false;
    this.visita = {
      nombres: '',
      apellidos: '',
      documento: '',
      foto: '',
      telefono: '',
      tipo: '',
      direccion: '',
    };
  }

  busquedaForm: FormGroup = this.fb.group({
    busqueda: [''],
  });

  visitaForm: FormGroup = this.fb.group({
    nombres: [{ value: '', disabled: true }],
    apellidos: [{ value: '', disabled: true }],
    documento: [{ value: null, disabled: true }],
    foto: [{ value: '', disabled: true }],
    telefono: [{ value: null, disabled: true }],
    tipo: [{ value: '', disabled: true }],
    direccion: [{ value: '', disabled: true }],
  });

  buscar() {
    const documento = this.busquedaForm.get('busqueda')?.value;
    try {
      this.visitasService.buscarVisita(documento).subscribe((visita) => {
        if (visita) {
          this.visita = visita;
          this.visitaForm.patchValue({
            nombres: this.visita.nombres,
            apellidos: this.visita.apellidos,
            documento: this.visita.documento,
            foto: this.visita.foto ?? '',
            telefono: this.visita.telefono,
            tipo: this.visita.tipo,
            direccion: this.visita.direccion ?? '',
          });
        } else {
          alert('No se encontro ningun registro con ese documento');
        }
      });
    } catch (error) {
      console.log('error');
      console.log(error);
      alert('Error en la búsqueda: ' + error);
    }
  }
  actualizar() {
    this.visitaForm.get('nombres')?.enable();
    this.visitaForm.get('apellidos')?.enable();
    this.visitaForm.get('documento')?.enable();
    this.visitaForm.get('foto')?.enable();
    this.visitaForm.get('telefono')?.enable();
    this.visitaForm.get('tipo')?.enable();
    this.visitaForm.get('direccion')?.enable();
    this.modificando = true;
  }

  updateVisita() {
    try {
      console.log(this.visita);
      this.visitaForm.value.foto = this.base64Image
        ? this.base64Image
        : this.visita.foto;
      console.log(this.visitaForm.value);
      this.visitasService.updateVisita(this.visita.id!, this.visitaForm.value);
      this.visita = {
        nombres: '',
        apellidos: '',
        documento: '',
        foto: '',
        telefono: '',
        tipo: '',
        direccion: '',
      };
      this.visitaForm.reset();
      this.visitaForm.get('nombres')?.disable();
      this.visitaForm.get('apellidos')?.disable();
      this.visitaForm.get('documento')?.disable();
      this.visitaForm.get('foto')?.disable();
      this.visitaForm.get('telefono')?.disable();
      this.visitaForm.get('tipo')?.disable();
      this.visitaForm.get('direccion')?.disable();
      this.modificando = false;
      this.base64Image = '';
      alert('actualizado');
    } catch (error) {
      alert(`error ${error}`);
    }
  }

  crearPdf() {
    console.log('Creando PDF');
    console.log(this.visita);
    let fechaActual = new Date();
    let fechaFormateada = format(fechaActual, 'dd-MM-yyyy');

    // Ahora fechaFormateada es una cadena en formato 'dd-MMM-yyyy'
    console.log(fechaFormateada);

    // Ahora fechaFormateada es una cadena en formato 'dd-MM-yyyy'
    const docDefinition: any = {
      pageSize: 'LETTER',
      // pageOrientation: 'landscape',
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
            margin: [10, 10, 10, 0],
          },
          {
            text: 'Reporte',
            bold: true,
            alignment: 'center',
            margin: [0, 10, 10, 0],
          },
          {
            text: fechaFormateada,
            bold: true,
            alignment: 'right',
            margin: [0, 10, 10, 0],
          },
        ],
      },
      content: [
        {
          text: '\n\n FICHA DE REGISTRO DE VISITANTES \n\n',
          fontSize: 20,
          alignment: 'center',
        },
        {
          columns: [
            [
              [
                {
                  text: [{ text: 'Nombre Completo: ', bold: true }],
                },
                {
                  style: 'superMargin',
                  table: {
                    widths: ['*'],
                    body: [[this.visita.nombres + ' ' + this.visita.apellidos]],
                  },
                },
              ],
              {
                text: '\n',
              },
              [
                {
                  columns: [
                    {
                      text: [{ text: 'N° de Documento: ', bold: true }],
                    },
                    {
                      text: [{ text: 'N° de Teléfono: ', bold: true }],
                    },
                  ],
                },
                {
                  columns: [
                    {
                      style: 'superMargin',
                      table: {
                        widths: ['*'],
                        body: [[this.visita.documento]],
                      },
                    },
                    {
                      style: 'superMargin',
                      table: {
                        widths: ['*'],
                        body: [[this.visita.telefono]],
                      },
                    },
                  ],
                },
              ],
              {
                text: '\n',
              },
              [
                {
                  text: [{ text: 'Tipo de Visitante: ', bold: true }],
                },
                {
                  style: 'superMargin',
                  table: {
                    widths: [160],
                    body: [[this.visita.tipo]],
                  },
                },
              ],
              {
                text: '\n',
              },
              [
                {
                  text: [{ text: 'Dirección: ', bold: true }],
                },
                {
                  style: 'superMargin',
                  table: {
                    widths: ['*'],
                    body: [
                      [
                        this.visita.direccion != ''
                          ? this.visita.direccion
                          : 'N/A',
                      ],
                    ],
                  },
                },
              ],
              {
                text: '\n',
              },
            ],
            {
              image: this.visita.foto,
              width: 150,
              height: 150,
              alignment: 'center',
            },
          ],
        },
      ],
      styles: {
        superMargin: {
          margin: [0, 0, 20, 0],
          // fontSize: 15
        },
      },
      footer: function (currentPage: any, pageCount: string) {
        return {
          table: {
            widths: ['*'],
            body: [
              [
                {
                  text: 'Página ' + currentPage + ' de ' + pageCount,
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
