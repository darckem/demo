import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  AfterViewInit,
} from '@angular/core';
import { WebcamImage, WebcamInitError, WebcamUtil } from 'ngx-webcam';
import { Observable, Subject } from 'rxjs';

import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import format from 'date-fns/format';
import { PageSize } from 'pdfmake/interfaces';
import { environment } from 'src/environments/environment';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';

(<any>pdfMake).vfs = pdfFonts.pdfMake.vfs;

@Component({
  selector: 'app-nueva',
  templateUrl: './nueva.component.html',
  styleUrls: ['./nueva.component.css'],
})
export class NuevaComponent implements OnInit, AfterViewInit {
  base64Image!: string;
  selectedImage!: string | ArrayBuffer | null;
  tempUrl: string = '';
  tempDescription: string = '';
  public procesandoAccion: boolean = false;
  file: File | undefined;
  form!: FormGroup;
  @ViewChild('videoElement', { static: false }) videoElementRef!: ElementRef;

  public stream: MediaStream | null = null;
  public torchActivo: boolean = false;

  constructor(private fb: FormBuilder) {}
  ngAfterViewInit(): void {
    this.manejarVideo(); // Para inicial
  }

  ngOnInit(): void {
    WebcamUtil.getAvailableVideoInputs().then(
      (mediaDevices: MediaDeviceInfo[]) => {
        this.multiplesCamarasDisponibles =
          mediaDevices && mediaDevices.length > 1;
      }
    );
    this.form = this.fb.group({
      items: this.fb.array([]),
    });
    this.agregarItem();
  }

  get items(): FormArray {
    return this.form.get('items') as FormArray;
  }

  agregarItem(): void {
    const now = new Date();

    if (this.tempUrl && this.tempDescription.trim()) {
      this.items.push(
        this.fb.group({
          url: [this.tempUrl],
          description: [this.tempDescription],
          timestamp: [now],
        })
      );
      // limpiar temporales
      this.tempUrl = '';
      this.tempDescription = '';
    }
  }

  removeItem(index: number) {
    this.items.removeAt(index);
  }

  onFileSelected(event: any, index: number) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.base64Image = e.target.result;
        this.selectedImage = e.target.result;
        const item = this.items.at(index);
        item.patchValue({
          file: file,
          url: e.target.result,
        });
      };
      reader.readAsDataURL(file);
    }
  }

  // Hacer Toogle on/off
  public mostrarWebcam = true;
  public permitirCambioCamara = true;
  public multiplesCamarasDisponibles = false;
  public dispositivoId!: string;
  public opcionesVideo: MediaTrackConstraints = {
    //width: {ideal: 1024};
    //height: {ideal: 576}
  };

  // Errores al iniciar la cámara
  public errors: WebcamInitError[] = [];

  // Ultima captura o foto
  public imagenWebcam!: WebcamImage;

  // Cada Trigger para una nueva captura o foto
  public trigger: Subject<void> = new Subject<void>();

  // Cambiar a la siguiente o anterior cámara
  private siguienteWebcam: Subject<boolean | string> = new Subject<
    boolean | string
  >();

  public triggerCaptura(): void {
    this.trigger.next();
  }

  public toggleWebcam(): void {
    this.mostrarWebcam = !this.mostrarWebcam;
  }

  public handleInitError(error: WebcamInitError): void {
    this.errors.push(error);
  }

  public showNextWebcam(directionOnDeviceId: boolean | string): void {
    this.siguienteWebcam.next(directionOnDeviceId);
  }

  public handleImage(imagenWebcam: WebcamImage): void {
    // console.info('Imagen de la webcam recibida: ', imagenWebcam);
    this.tempUrl = imagenWebcam.imageAsDataUrl;
  }

  public cameraSwitched(dispositivoId: string): void {
    this.dispositivoId = dispositivoId;
    this.manejarVideo(); // Cada vez que cambias de cámara
  }

  public get triggerObservable(): Observable<void> {
    return this.trigger.asObservable();
  }

  public get nextWebcamObservable(): Observable<boolean | string> {
    return this.siguienteWebcam.asObservable();
  }

  public manejarVideo(): void {
    const container = this.videoElementRef?.nativeElement;
    if (!container) return;

    let intentos = 0;
    const maxIntentos = 20;

    const buscarStream = () => {
      const video = container.querySelector('video') as HTMLVideoElement;
      if (video && video.srcObject) {
        this.stream = video.srcObject as MediaStream;
        console.log('✅ Stream capturado con éxito');
        clearInterval(intervalo);
      } else {
        intentos++;
        if (intentos >= maxIntentos) {
          console.warn('⚠️ No se pudo capturar el stream tras varios intentos');
          clearInterval(intervalo);
        }
      }
    };

    const intervalo = setInterval(buscarStream, 300);
  }

  public toggleTorch(): void {
    if (!this.stream) {
      console.warn('Stream no disponible');
      return;
    }

    const track = this.stream.getVideoTracks()[0];

    this.torchActivo = !this.torchActivo;

    (track as any)
      .applyConstraints({
        advanced: [{ torch: this.torchActivo }],
      })
      .catch((err: any) => {
        console.warn('Torch no soportado:', err);
        this.torchActivo = false;
      });
  }

  generarPDF(): void {
    let fechaActual = new Date();
    let fechaFormateada = format(fechaActual, 'dd-MM-yyyy');
    const items = this.items.value;

    // agrupamos de a 3 elementos por fila
    const rows = [];
    for (let i = 0; i < items.length; i += 3) {
      const rowItems = items.slice(i, i + 3);

      while (rowItems.length < 3) {
        rowItems.push({ empty: true });
      }

      const row = rowItems.map(
        (item: { empty: any; url: any; description: any; timestamp: any }) => {
          if (item.empty) {
            return {
              text: '',
              width: 180,
              margin: [5, 5, 5, 5],
            };
          }
          return {
            stack: [
              {
                image: item.url,
                width: 150,
                alignment: 'center',
              },
              {
                text: item.description,
                fontSize: 10,
                alignment: 'justify',
                maxWidth: 150,
                margin: [10, 0, 10, 5],
              },
              {
                text: `hora: ${format(item.timestamp, 'HH:mm')}`,
                fontSize: 8,
                alignment: 'right',
                color: 'gray',
                margin: [0, 0, 10, 5],
              },
            ],
            margin: [5, 5, 5, 5],
            width: 180,
          };
        }
      );
      rows.push({ columns: row });
    }

    // Ahora agrupamos filas en páginas de 3 filas máximo
    const pages = [];

    for (let i = 0; i < rows.length; i += 3) {
      const pageRows = rows.slice(i, i + 3);

      const isLastGroup = i + 3 >= rows.length; // 🤔 ¿es el último grupo?

      const pageGroup: any = {
        stack: pageRows,
      };

      // Solo ponemos salto de página si NO es el último grupo
      if (!isLastGroup) {
        pageGroup.pageBreak = 'after';
      }

      pages.push(pageGroup);
    }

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
          text: 'REPORTE DE RONDA',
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
                  text: 'A: ',
                  bold: true,
                  margin: [100, 0, 0, 5],
                },
                {
                  width: '*',
                  text: environment.nombreCondominio,
                },
              ],
            },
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
            {
              columns: [
                {
                  width: '30%',
                  text: 'REF: ',
                  bold: true,
                  margin: [100, 0, 0, 5],
                },
                {
                  width: '*',
                  text: [
                    {
                      text: 'REPORTE DE RONDA REALIZADA A HORAS: ',
                      bold: true,
                    },
                    {
                      text: format(items[0].timestamp, 'HH:mm \n'),
                      bold: true,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          text: '',
          margin: [0, 10],
        },
        ...pages,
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
                  text: 'SUPERVISOR DE RONDAS',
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
      // pageMargins: [20, 20, 20, 20] as [number, number, number, number],
    };

    const nombre = format(items[0].timestamp, 'dd-MM-yyyy HH-mm');
    pdfMake.createPdf(docDefinition).download(`${nombre} REPORTE DE RONDA.pdf`); // o .download('archivo.pdf')
  }

  reset() {
    this.form.reset();
    this.items.clear();
    this.agregarItem();
    this.tempUrl = '';
    this.tempDescription = '';
  }
}
