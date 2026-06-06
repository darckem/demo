import { Component, OnInit } from '@angular/core';
import { UnidadesService } from 'src/app/unidades/services/unidades.service';
import { Unidad } from 'src/app/unidades/interfaces/unidades.interface';
import { FormBuilder, FormGroup } from '@angular/forms';
import { format } from 'date-fns';

import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { environment } from 'src/environments/environment';
import { UserService } from 'src/app/auth/services/user.service';

(<any>pdfMake).vfs = pdfFonts.pdfMake.vfs;

@Component({
  templateUrl: './detalle.component.html',
  styles: [
    `
      .form-check-input {
        width: 2em !important;
        height: 2em !important;
      }
    `,
  ],
})
export class DetalleComponent {
  residentes!: Unidad[];
  residente: Unidad;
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
    this.unidadesService
      .getUnidades()
      .subscribe((unidades) => (this.residentes = unidades));
  }
  constructor(
    private unidadesService: UnidadesService,
    private fb: FormBuilder,
    private userService: UserService
  ) {
    this.user = '';
    this.modificando = false;
    this.residente = {
      departamento: '',
      nombres: '',
      apellidos: '',
      docIdentidad: '',
      telefono: '',
      correoElectronico: '',
      foto: '',
      familiar: '',
      inquilino: false,
      titular: false,
      placa: '',
      marca: '',
      color: '',
      fechaIngreso: '',
      fechaSalida: '',
      bodega: '',
      nroParqueo: '',
      observaciones: '',
    };
  }
  residenteForm: FormGroup = this.fb.group({
    departamento: [{ value: '', disabled: true }],
    nombres: [{ value: '', disabled: true }],
    apellidos: [{ value: '', disabled: true }],
    docIdentidad: [{ value: '', disabled: true }],
    telefono: [{ value: '', disabled: true }],
    correo: [{ value: '', disabled: true }],
    foto: [{ value: '', disabled: true }],
    familiar: [{ value: '', disabled: true }],
    inquilino: [{ value: false, disabled: true }],
    titular: [{ value: false, disabled: true }],
    placa: [{ value: '', disabled: true }],
    marca: [{ value: '', disabled: true }],
    color: [{ value: '', disabled: true }],
    fechaIngreso: [{ value: '', disabled: true }],
    fechaSalida: [{ value: '', disabled: true }],
    bodega: [{ value: '', disabled: true }],
    numeroParqueo: [{ value: '', disabled: true }],
    observaciones: [{ value: '', disabled: true }],
  });
  busquedaForm: FormGroup = this.fb.group({
    busqueda: [''],
  });

  buscar() {
    const documento = this.busquedaForm.get('busqueda')?.value;

    if (documento != null) {
      const doc = documento.split(' ');
      const res = this.residentes.filter((res) => res.docIdentidad == doc[0]);
      this.residente = res[0];
      console.log('datos del residente');
      console.log(this.residente);
      this.residenteForm.patchValue({
        departamento: this.residente.departamento,
        nombres: this.residente.nombres,
        apellidos: this.residente.apellidos,
        docIdentidad: this.residente.docIdentidad,
        telefono: this.residente.telefono,
        correo: this.residente.correoElectronico,
        foto: this.residente.foto ?? '',
        familiar: this.residente.familiar,
        inquilino: this.residente.inquilino,
        titular: this.residente.titular ?? false,
        placa: this.residente.placa ?? '',
        marca: this.residente.marca ?? '',
        color: this.residente.color ?? '',
        fechaIngreso: this.residente.fechaIngreso,
        fechaSalida: this.residente.fechaSalida,
        bodega: this.residente.bodega,
        numeroParqueo: this.residente.nroParqueo ?? '',
        observaciones: this.residente.observaciones ?? '',
      });
    }
  }

  formatFecha(fecha: string) {
    const date = new Date(fecha);
    const fechaFormateada = format(date, 'dd-MM-yyyy');
    return fechaFormateada;
  }

  crearPdf() {
    console.log('Creando PDF');
    console.log(this.residente);
    console.log(this.formatFecha(this.residente.fechaIngreso));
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
          text: '\n\n FICHA DE REGISTRO DE RESIDENTES \n\n',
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
                    body: [
                      [this.residente.nombres + ' ' + this.residente.apellidos],
                    ],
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
                        body: [[this.residente.docIdentidad]],
                      },
                    },
                    {
                      style: 'superMargin',
                      table: {
                        widths: ['*'],
                        body: [[this.residente.telefono]],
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
                  text: [
                    { text: 'Correo Electrónico: ', bold: true },
                    // this.residente.marca ?? 'Sin vehiculo',
                  ],
                },
                {
                  style: 'superMargin',
                  table: {
                    widths: ['*'],
                    body: [[this.residente.correoElectronico]],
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
                      text: 'Tipo de Residente: ',
                      bold: true,
                    },
                    {
                      text: 'Titular: ',
                      bold: true,
                    },
                    {
                      text: 'Familiar: ',
                      bold: true,
                    },
                  ],
                },
                {
                  columns: [
                    {
                      style: 'superMargin',
                      table: {
                        widths: ['*'],
                        body: [
                          [
                            this.residente.inquilino == true
                              ? 'Inquilino'
                              : 'Propietario',
                          ],
                        ],
                      },
                    },
                    {
                      style: 'superMargin',
                      table: {
                        widths: ['*'],
                        body: [
                          [
                            this.residente.titular == true
                              ? 'Verdadero'
                              : 'Falso',
                          ],
                        ],
                      },
                    },
                    {
                      style: 'superMargin',
                      table: {
                        widths: ['*'],
                        body: [[this.residente.familiar]],
                      },
                    },
                  ],
                },
              ],
              {
                text: '\n',
              },
            ],
            {
              image: this.residente.foto
                ? this.residente.foto
                : environment.logo,
              width: 150,
              height: 150,
              alignment: 'center',
            },
          ],
        },
        {
          columns: [
            {
              text: [
                { text: 'N° de Parqueo: ', bold: true },
                // this.formatFecha(this.residente.fechaIngreso),
              ],
            },
            {
              text: [
                { text: 'Placa del Vehículo: ', bold: true },
                // this.residente.fechaSalida == ''
                //   ? 'Sin fecha de salida'
                //   : this.formatFecha(this.residente.fechaSalida),
              ],
            },
            {
              text: [
                { text: 'Marca del Vehículo: ', bold: true },
                // this.residente.nroParqueo ?? 'Sin parqueo',
              ],
            },
            {
              text: [
                { text: 'Color del Vehículo: ', bold: true },
                // this.residente.nroParqueo ?? 'Sin parqueo',
              ],
            },
          ],
        },
        {
          columns: [
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [[this.residente.nroParqueo ?? 'N/A']],
              },
            },
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [[this.residente.placa ?? 'N/A']],
              },
            },
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [[this.residente.marca ?? 'N/A']],
              },
            },
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [[this.residente.color ?? 'N/A']],
              },
            },
          ],
        },
        {
          text: '\n',
        },
        {
          columns: [
            {
              text: [
                { text: 'Departamento: ', bold: true },
                // this.formatFecha(this.residente.fechaIngreso),
              ],
            },
            {
              text: [
                { text: 'Ingreso: ', bold: true },
                // this.formatFecha(this.residente.fechaIngreso),
              ],
            },
            {
              text: [
                { text: 'Salida: ', bold: true },
                // this.formatFecha(this.residente.fechaIngreso),
              ],
            },
            {
              text: [
                { text: 'Bodega: ', bold: true },
                // this.formatFecha(this.residente.fechaIngreso),
              ],
            },
          ],
        },
        {
          columns: [
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [[this.residente.departamento]],
              },
            },
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [[this.formatFecha(this.residente.fechaIngreso)]],
              },
            },
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [
                  [
                    this.residente.fechaSalida
                      ? this.formatFecha(this.residente.fechaSalida)
                      : 'N/A',
                  ],
                ],
              },
            },
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [
                  [this.residente.bodega != '' ? this.residente.bodega : 'N/A'],
                ],
              },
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

  actualizar() {
    this.residenteForm.get('departamento')?.enable();
    this.residenteForm.get('nombres')?.enable();
    this.residenteForm.get('apellidos')?.enable();
    this.residenteForm.get('docIdentidad')?.enable();
    this.residenteForm.get('telefono')?.enable();
    this.residenteForm.get('correo')?.enable();
    this.residenteForm.get('foto')?.enable();
    this.residenteForm.get('familiar')?.enable();
    this.residenteForm.get('inquilino')?.enable();
    this.residenteForm.get('titular')?.enable();
    this.residenteForm.get('placa')?.enable();
    this.residenteForm.get('marca')?.enable();
    this.residenteForm.get('color')?.enable();
    this.residenteForm.get('fechaIngreso')?.enable();
    this.residenteForm.get('fechaSalida')?.enable();
    this.residenteForm.get('bodega')?.enable();
    this.residenteForm.get('numeroParqueo')?.enable();
    this.residenteForm.get('observaciones')?.enable();
    this.modificando = true;
  }
  updateResidente() {
    try {
      console.log('Actualizando residente');
      console.log(this.residentes);
      this.residenteForm.value.foto = this.base64Image
        ? this.base64Image
        : this.residente.foto;
      console.log(this.residenteForm.value);
      this.unidadesService.updateResidente(
        this.residente.id!,
        this.residenteForm.value
      );
      this.residente = {
        departamento: '',
        nombres: '',
        apellidos: '',
        docIdentidad: '',
        telefono: '',
        correoElectronico: '',
        foto: '',
        familiar: '',
        inquilino: false,
        titular: false,
        placa: '',
        marca: '',
        color: '',
        fechaIngreso: '',
        fechaSalida: '',
        bodega: '',
        nroParqueo: '',
        observaciones: '',
      };
      this.residenteForm.reset();
      this.residenteForm.get('departamento')?.disable();
      this.residenteForm.get('nombres')?.disable();
      this.residenteForm.get('apellidos')?.disable();
      this.residenteForm.get('docIdentidad')?.disable();
      this.residenteForm.get('telefono')?.disable();
      this.residenteForm.get('correo')?.disable();
      this.residenteForm.get('foto')?.disable();
      this.residenteForm.get('familiar')?.disable();
      this.residenteForm.get('inquilino')?.disable();
      this.residenteForm.get('titular')?.disable();
      this.residenteForm.get('placa')?.disable();
      this.residenteForm.get('marca')?.disable();
      this.residenteForm.get('color')?.disable();
      this.residenteForm.get('fechaIngreso')?.disable();
      this.residenteForm.get('fechaSalida')?.disable();
      this.residenteForm.get('bodega')?.disable();
      this.residenteForm.get('numeroParqueo')?.disable();
      this.residenteForm.get('observaciones')?.disable();
      this.busquedaForm.reset();
      this.modificando = false;
      this.base64Image = '';
      alert('Actualizado');
    } catch (error) {
      alert(`error ${error}`);
    }
  }
}
