import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { format } from 'date-fns';

import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { Airbnb } from 'src/app/airbnb/interfaces/airbnb.interface';
import { AirbnbService } from 'src/app/airbnb/services/airbnb.service';
import { environment } from 'src/environments/environment';

(<any>pdfMake).vfs = pdfFonts.pdfMake.vfs;

@Component({
  selector: 'app-detalle',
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
export class DetalleComponent implements OnInit {

  airbnbs!: Airbnb[];
  airbnb: Airbnb;

  ngOnInit(): void {
    console.log(this.airbnbs)
    this.airbnbService.getAllAirbnb().subscribe((airbnbs) => (this.airbnbs = airbnbs));
    console.log(this.airbnbs)
  }

  constructor(private airbnbService: AirbnbService, private fb: FormBuilder){
    this.airbnb = {
      departamento: '',
      nombres: '',
      apellidos: '',
      docIdentidad: '',
      telefono: '',
      correoElectronico: '',
      foto: '',
      familiar: '',
      titular: false,
      placa: '',
      marca: '',
      color: '',
      ingreso: '',
      salida: '',
      bodega: '',
      nroParqueo: '',
      observaciones: '',
      guardiaI: '',
      guardiaS: ''
    };
  }
  airbnbForm = this.fb.group({
    departamento: [{ value: '', disabled: true }],
    nombres: [{ value: '', disabled: true }],
    apellidos: [{ value: '', disabled: true }],
    docIdentidad: [{ value: '', disabled: true }],
    telefono: [{ value: '', disabled: true }],
    correoElectronico: [{ value: '', disabled: true }],
    foto: [{ value: '', disabled: true }],
    familiar: [{ value: '', disabled: true }],
    // inquilino: [{ value: false, disabled: true }],
    titular: [{ value: false, disabled: true }],
    placa: [{ value: '', disabled: true }],
    marca: [{ value: '', disabled: true }],
    color: [{ value: '', disabled: true }],
    ingreso: [{ value: '', disabled: true }],
    salida: [{ value: '', disabled: true }],
    bodega: [{ value: '', disabled: true }],
    numeroParqueo: [{ value: '', disabled: true }],
    observaciones: [{ value: '', disabled: true }],
  });
  busquedaForm = this.fb.group({
    busqueda: [''],
  });
  actualizar(){}
  buscar(){
    const documento = this.busquedaForm.get('busqueda')?.value;

    if(documento != null){
      const doc = documento.split(' ');
      const res = this.airbnbs.filter((res)=> res.docIdentidad == doc[0]);
      this.airbnb = res[0]
      console.log('datos airbnb');
      console.log(this.airbnb);
      this.airbnbForm.patchValue({
        departamento: this.airbnb.departamento,
        nombres: this.airbnb.nombres,
        apellidos: this.airbnb.apellidos,
        docIdentidad: this.airbnb.docIdentidad,
        telefono: this.airbnb.telefono,
        correoElectronico: this.airbnb.correoElectronico,
        foto: this.airbnb.foto,
        familiar: this.airbnb.familiar,
        // inquilino: this.airbnb.inquilino,
        titular: this.airbnb.titular,
        placa: this.airbnb.placa,
        marca: this.airbnb.marca,
        color: this.airbnb.color,
        ingreso: this.airbnb.ingreso,
        salida: this.airbnb.salida,
        bodega: this.airbnb.bodega,
        numeroParqueo: this.airbnb.nroParqueo,
        observaciones: this.airbnb.observaciones,
      })
    }
  }

  crearPdf() {
    console.log('Creando PDF');
    console.log(this.airbnb);
    // console.log(this.formatFecha(this.airbnb.ingreso))
    let fechaActual = new Date();
    console.log(new Date());
    console.log(fechaActual);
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
          text: '\n\n FICHA DE REGISTRO DE AIRBNB \n\n',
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
                      [this.airbnb.nombres + ' ' + this.airbnb.apellidos],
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
                      text: [{text: 'N° de Documento: ', bold: true}], 
                    },
                    {                    
                      text: [{text: 'N° de Teléfono: ', bold: true}], 
                    },
                  ],
                },
                {
                  columns:[
                    {
                      style: 'superMargin',
                      table: {
                        widths: ['*'],
                        body: [
                          [this.airbnb.docIdentidad],
                        ],
                      },
                    },
                    {
                      style: 'superMargin',
                      table: {
                        widths: ['*'],
                        body: [
                          [this.airbnb.telefono],
                        ],
                      },
                    },
                  ]
                }
              ],
              {
                text: '\n',
              },
              [
                {
                  text: [
                    { text: 'Correo Electrónico: ', bold: true },
                        // this.airbnb.marca ?? 'Sin vehiculo',
                  ],
                },
                {
                  style: 'superMargin',
                  table: {
                    widths: ['*'],
                    body: [
                      [this.airbnb.correoElectronico],
                    ],
                  },
                },
              ],
              {
                text: '\n',
              },
              [
                {
                  columns:[
                    
                    {
                      text: 'Titular: ', bold: true
                    },
                    {
                      text:'Familiar: ', bold: true
                    }
                  ]
                },
                {
                  columns:[
                    
                    {
                      style: 'superMargin',
                      table: {
                        widths: ['*'],
                        body: [
                          [this.airbnb.titular == true ? 'Verdadero':'Falso'],
                        ],
                      },
                    },
                    {
                      style: 'superMargin',
                      table: {
                        widths: ['*'],
                        body: [
                          [this.airbnb.familiar == '' ? 'N/A': this.airbnb.familiar],
                        ],
                      },
                    },
                  ]
                }
              ],
              {
                text: '\n',
              },
            ],
            {
              image: this.airbnb.foto,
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
                // this.formatFecha(this.airbnb.fechaIngreso),
              ],
            },
            {
              text: [
                { text: 'Placa del Vehículo: ', bold: true },
                // this.airbnb.fechaSalida == ''
                //   ? 'Sin fecha de salida'
                //   : this.formatFecha(this.airbnb.fechaSalida),
              ],
            },
            {
              text: [
                { text: 'Marca del Vehículo: ', bold: true },
                // this.airbnb.nroParqueo ?? 'Sin parqueo',
              ],
            },
            {
              text: [
                { text: 'Color del Vehículo: ', bold: true },
                // this.airbnb.nroParqueo ?? 'Sin parqueo',
              ],
            },
          ],
        },
        {
          columns:[
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [
                  [this.airbnb.nroParqueo ?? 'N/A'],
                ],
              },
            },
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [
                  [this.airbnb.placa ?? 'N/A'],
                ],
              },
            },
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [
                  [this.airbnb.marca ?? 'N/A'],
                ],
              },
            },
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [
                  [this.airbnb.color ?? 'N/A'],
                ],
              },
            },
          ]
        },
        {
          text: '\n',
        },
        {
          columns: [
            {
              text: [
                { text: 'Departamento: ', bold: true },
                // this.formatFecha(this.airbnb.fechaIngreso),
              ],
            },
            {
              text: [
                { text: 'Ingreso: ', bold: true },
                // this.formatFecha(this.airbnb.fechaIngreso),
              ],
            },
            {
              text: [
                { text: 'Salida: ', bold: true },
                // this.formatFecha(this.airbnb.fechaIngreso),
              ],
            },
            {
              text: [
                { text: 'Bodega: ', bold: true },
                // this.formatFecha(this.airbnb.fechaIngreso),
              ],
            },
          ]
        },
        {
          columns:[
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [
                  [this.airbnb.departamento],
                ],
              },
            },
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [
                  [this.airbnb.ingreso],
                ],
              },
            },
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [
                  [this.airbnb.salida ? this.airbnb.salida :'N/A'],
                ],
              },
            },
            {
              style: 'superMargin',
              table: {
                widths: ['*'],
                body: [
                  [this.airbnb.bodega != '' ? this.airbnb.bodega : 'N/A'],
                ],
              },
            },
          ]
        }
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
                { text: 'Página ' + currentPage + ' de ' + pageCount, alignment: 'center' },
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
