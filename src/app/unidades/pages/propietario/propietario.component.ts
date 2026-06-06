import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UnidadesService } from '../../services/unidades.service';
import { format } from 'date-fns';
import { WebcamImage, WebcamInitError, WebcamUtil } from 'ngx-webcam';
import { Observable, Subject } from 'rxjs';

@Component({
  selector: 'app-propietario',
  templateUrl: './propietario.component.html',
  styles: [
    `
      .form-check-input {
        width: 2em !important;
        height: 2em !important;
      }
    `,
  ],
})
export class PropietarioComponent implements OnInit {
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
        this.selectedImage = e.target.result;
        console.log(this.imagenWebcam);
      };
      reader.readAsDataURL(this.file);
    }
  }

  // getSelectedFileUrl(): SafeUrl {
  //   if (this.file) {
  //     const objectUrl = URL.createObjectURL(this.file);
  //     return this.sanitizer.bypassSecurityTrustUrl(objectUrl);
  //   }
  //   return '';
  // }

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
    this.imagenWebcam.imageAsDataUrl;
    this.base64Image = this.imagenWebcam.imageAsDataUrl;
    // comntar esta linea para que no se guarde la imagen en el formulario
    // this.file = this.webcam.base64toFile(this.imagenWebcam.imageAsBase64, String(this.propietarioForm.value.doc))
    // console.log(this.file)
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
    console.info('Imagen de la webcam recibida: ', imagenWebcam);
    this.imagenWebcam = imagenWebcam;
  }

  public cameraSwitched(dispositivoId: string): void {
    console.log('Dispositivo Actual: ' + dispositivoId);
    this.dispositivoId = dispositivoId;
  }

  public get triggerObservable(): Observable<void> {
    return this.trigger.asObservable();
  }

  public get nextWebcamObservable(): Observable<boolean | string> {
    return this.siguienteWebcam.asObservable();
  }

  constructor(
    private fb: FormBuilder,
    private unidadesService: UnidadesService
  ) {}
  ngOnInit(): void {
    WebcamUtil.getAvailableVideoInputs().then(
      (mediaDevices: MediaDeviceInfo[]) => {
        this.multiplesCamarasDisponibles =
          mediaDevices && mediaDevices.length > 1;
      }
    );
    this.propietarioForm.get('ifvehiculo')?.valueChanges.subscribe((value) => {
      if (value == false) {
        this.propietarioForm.get('placa')?.disable();
        this.propietarioForm.get('marca')?.disable();
        this.propietarioForm.get('color')?.disable();
        // this.propietarioForm.get('numero')?.disable();
      } else {
        this.propietarioForm.get('placa')?.enable();
        this.propietarioForm.get('marca')?.enable();
        this.propietarioForm.get('color')?.enable();
        // this.propietarioForm.get('numero')?.enable();
      }
    });

    // this.propietarioForm.value.numero.split('-');
  }

  propietarioForm: FormGroup = this.fb.group({
    edificio: [, [Validators.required]],
    tipo: ['Residencial', [Validators.required]],
    departamento: [, [Validators.required]],
    nombres: [, [Validators.required]],
    apellidos: [, [Validators.required]],
    doc: [, [Validators.required]],
    telefono: [, [Validators.required]],
    correo: [''],
    foto: [''],
    ifvehiculo: [false],
    placa: [{ value: null, disabled: true }],
    marca: [{ value: null, disabled: true }],
    color: [{ value: null, disabled: true }],
    numeroParqueo: [],
    bodega: [],
    extension: [],
    fechaIngreso: [, [Validators.required]],
    fechaSalida: [''],
  });

  guardar() {
    this.procesandoAccion = true;
    try {
      if (this.propietarioForm.value.numeroParqueo) {
        for (const num of this.propietarioForm.value.numeroParqueo
          .split('-')
          .map(Number)) {
          this.unidadesService.addParqueo({
            numeroParqueo: num,
            propietario: this.propietarioForm.value.doc,
            alquilado: '',
            estado: false,
          });
        }
      }
      this.propietarioForm.value.foto = this.base64Image
        ? this.base64Image
        : '';
      this.propietarioForm.value.fecha = format(new Date(), 'dd-MM-yyyy');
      this.unidadesService.addPropietario(this.propietarioForm.value);
      this.procesandoAccion = false;
      this.file = undefined;
      this.base64Image = '';
      this.propietarioForm.reset();
      console.log('guardado');
    } catch (e) {
      this.procesandoAccion = false;
      console.log(e);
    }

    //   this.webcam.uploadImage(this.file!)
    //     .then(response =>{
    //       this.propietarioForm.value.foto = response;
    //       this.propietarioForm.value.fecha = format(new Date(), 'dd/MM/yyyy');
    //       console.log(this.propietarioForm.value.fecha)
    //       this.unidadesService.addPropietario(this.propietarioForm.value);
    //       this.procesandoAccion = false;
    //       this.file = undefined;
    //       this.propietarioForm.reset();
    //     })
    //     .catch(e => console.log(e));
    // } catch (e) {
    //   this.procesandoAccion = false;
    //   console.log(e);
    // }
  }

  // async guardar(){
  //   try {
  //     if (this.propietarioForm.value.numero) {
  //       console.log('valor')
  //       for (const num of this.propietarioForm.value.numero.split('-').map(Number)) {
  //         console.log('for')
  //         await this.unidadesService.addParqueo({
  //           numero: num,
  //           propietario: this.propietarioForm.value.departamento,
  //           alquilado: '',
  //           estado: false
  //         });
  //       }
  //     }
  //     if (await this.unidadesService.addPropietario(this.propietarioForm.value)) {
  //       this.propietarioForm.reset();
  //     }
  //   } catch (err) {
  //     console.log(err);
  //   }
  // }
}
