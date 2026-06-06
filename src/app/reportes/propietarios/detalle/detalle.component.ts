import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Propietario } from 'src/app/unidades/interfaces/unidades.interface';
import { UnidadesService } from 'src/app/unidades/services/unidades.service';

import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { format } from 'date-fns';
import { environment } from 'src/environments/environment';
import { UserService } from 'src/app/auth/services/user.service';

(<any>pdfMake).vfs = pdfFonts.pdfMake.vfs;

@Component({
  templateUrl: './detalle.component.html',
  styles: [],
})
export class DetalleComponent {
  propietarios!: Propietario[];
  propietario: Propietario;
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
    this.unidadesService
      .getPropietarios()
      .subscribe((propietarios) => (this.propietarios = propietarios));
  }
  constructor(
    private unidadesService: UnidadesService,
    private fb: FormBuilder,
    private userService: UserService
  ) {
    this.user = '';
    this.modificando = false;
    this.propietario = {
      nombres: '',
      apellidos: '',
      doc: '',
      telefono: '',
      correo: '',
      departamento: '',
      extension: '',
      edificio: '',
      fechaIngreso: '',
      fechaSalida: '',
      marca: '',
      color: '',
      placa: '',
      bodega: '',
      numeroParqueo: '',
      foto: '',
      observaciones: '',
    };
  }
  propietarioForm: FormGroup = this.fb.group({
    nombres: [{ value: '', disabled: true }],
    apellidos: [{ value: '', disabled: true }],
    doc: [{ value: '', disabled: true }],
    telefono: [{ value: '', disabled: true }],
    correo: [{ value: '', disabled: true }],
    departamento: [{ value: '', disabled: true }],
    extension: [{ value: '', disabled: true }],
    edificio: [{ value: '', disabled: true }],
    fechaIngreso: [{ value: '', disabled: true }],
    fechaSalida: [{ value: '', disabled: true }],
    marca: [{ value: '', disabled: true }],
    color: [{ value: '', disabled: true }],
    placa: [{ value: '', disabled: true }],
    bodega: [{ value: '', disabled: true }],
    numeroParqueo: [{ value: '', disabled: true }],
    foto: [{ value: '', disabled: true }],
  });
  busquedaForm: FormGroup = this.fb.group({
    busqueda: [''],
  });

  buscar() {
    this.propietarioForm.reset();
    if (this.busquedaForm.get('busqueda')?.value != null) {
      const doc = this.busquedaForm.get('busqueda')?.value.split(' - ');
      const prop = this.propietarios.filter(
        (pro) => pro.departamento == doc[2]
      );
      const fil = prop.filter((pro) => pro.doc == doc[0]);
      this.propietario = fil[0];
      console.log(this.propietario);
      this.propietarioForm.patchValue({
        nombres: this.propietario.nombres,
        apellidos: this.propietario.apellidos,
        doc: this.propietario.doc,
        telefono: this.propietario.telefono,
        correo: this.propietario.correo,
        departamento: this.propietario.departamento,
        extension: this.propietario.extension,
        edificio: this.propietario.edificio,
        fechaIngreso: this.propietario.fechaIngreso,
        fechaSalida: this.propietario.fechaSalida
          ? this.propietario.fechaSalida
          : '',
        marca: this.propietario.marca ? this.propietario.marca : '',
        color: this.propietario.color ? this.propietario.color : '',
        placa: this.propietario.placa ? this.propietario.placa : '',
        bodega: this.propietario.bodega ? this.propietario.bodega : '',
        numeroParqueo: this.propietario.numeroParqueo
          ? this.propietario.numeroParqueo
          : '',
        foto: this.propietario.foto ? this.propietario.foto : '',
      });
    }
    // const doc = this.busquedaForm.get('busqueda')?.value;
  }

  // getImageAsBase64(imageUrl: string): string {
  //   const img = new Image();
  //   img.src = imageUrl;
  //   img.crossOrigin = 'Anonymous';
  //   const canvas = document.createElement('canvas');
  //   const ctx = canvas.getContext('2d')!;
  //   canvas.width = img.width;
  //   canvas.height = img.height;
  //   ctx.drawImage(img, 0, 0);
  //   const dataURL = canvas.toDataURL('image/jpg');
  //   return dataURL;
  // }

  formatFecha(fecha: string) {
    const date = new Date(fecha);
    const fechaFormateada = format(date, 'dd-MM-yyyy');
    return fechaFormateada;
  }

  crearPdf() {
    console.log('Creando PDF');
    console.log(this.propietario);
    console.log(this.formatFecha(this.propietario.fechaIngreso));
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
          text: '\n\n FICHA DE REGISTRO DE PROPIETARIOS \n\n',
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
                      [
                        this.propietario.nombres +
                          ' ' +
                          this.propietario.apellidos,
                      ],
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
                        body: [[this.propietario.doc]],
                      },
                    },
                    {
                      style: 'superMargin',
                      table: {
                        widths: ['*'],
                        body: [[this.propietario.telefono]],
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
                    body: [[this.propietario.correo]],
                  },
                },
              ],
              {
                text: '\n',
              },
            ],
            {
              image: this.propietario.foto
                ? this.propietario.foto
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
                body: [[this.propietario.numeroParqueo ?? 'N/A']],
              },
            },
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [[this.propietario.placa ?? 'N/A']],
              },
            },
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [[this.propietario.marca ?? 'N/A']],
              },
            },
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [[this.propietario.color ?? 'N/A']],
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
                body: [[this.propietario.departamento]],
              },
            },
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [[this.formatFecha(this.propietario.fechaIngreso)]],
              },
            },
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [
                  [
                    this.propietario.fechaSalida
                      ? this.formatFecha(this.propietario.fechaSalida)
                      : 'N/A',
                  ],
                ],
              },
            },
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [[this.propietario.bodega ?? 'N/A']],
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
    this.propietarioForm.get('nombres')?.enable();
    this.propietarioForm.get('apellidos')?.enable();
    this.propietarioForm.get('doc')?.enable();
    this.propietarioForm.get('telefono')?.enable();
    this.propietarioForm.get('correo')?.enable();
    this.propietarioForm.get('departamento')?.enable();
    this.propietarioForm.get('extension')?.enable();
    this.propietarioForm.get('edificio')?.enable();
    this.propietarioForm.get('fechaIngreso')?.enable();
    this.propietarioForm.get('fechaSalida')?.enable();
    this.propietarioForm.get('marca')?.enable();
    this.propietarioForm.get('color')?.enable();
    this.propietarioForm.get('placa')?.enable();
    this.propietarioForm.get('bodega')?.enable();
    this.propietarioForm.get('numeroParqueo')?.enable();
    this.modificando = true;
  }

  updateProp() {
    try {
      console.log(this.propietario);
      this.propietarioForm.value.foto = this.base64Image
        ? this.base64Image
        : this.propietario.foto;
      console.log(this.propietarioForm.value);
      this.unidadesService.updatePropietario(
        this.propietario.id!,
        this.propietarioForm.value
      );
      this.propietario = {
        nombres: '',
        apellidos: '',
        doc: '',
        telefono: '',
        correo: '',
        departamento: '',
        extension: '',
        edificio: '',
        fechaIngreso: '',
        fechaSalida: '',
        marca: '',
        color: '',
        placa: '',
        bodega: '',
        numeroParqueo: '',
        foto: '',
        observaciones: '',
      };
      this.propietarioForm.reset();
      this.propietarioForm.get('nombres')?.disable();
      this.propietarioForm.get('apellidos')?.disable();
      this.propietarioForm.get('doc')?.disable();
      this.propietarioForm.get('telefono')?.disable();
      this.propietarioForm.get('correo')?.disable();
      this.propietarioForm.get('departamento')?.disable();
      this.propietarioForm.get('extension')?.disable();
      this.propietarioForm.get('edificio')?.disable();
      this.propietarioForm.get('fechaIngreso')?.disable();
      this.propietarioForm.get('fechaSalida')?.disable();
      this.propietarioForm.get('marca')?.disable();
      this.propietarioForm.get('color')?.disable();
      this.propietarioForm.get('placa')?.disable();
      this.propietarioForm.get('bodega')?.disable();
      this.propietarioForm.get('numeroParqueo')?.disable();
      this.busquedaForm.reset();
      this.modificando = false;
      this.base64Image = '';
      alert('actualizado');
    } catch (err) {
      alert(`error ${err}`);
    }
  }
}
