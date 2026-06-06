import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { WebcamImage, WebcamInitError, WebcamUtil } from 'ngx-webcam';
import { Observable, Subject, Subscription, take } from 'rxjs';
import { WebcamService } from 'src/app/shared/services/webcam.service';
import { Propietario } from 'src/app/unidades/interfaces/unidades.interface';
import { UnidadesService } from 'src/app/unidades/services/unidades.service';
import { AirbnbService } from '../../services/airbnb.service';
import { format } from 'date-fns';
import { UserService } from 'src/app/auth/services/user.service';
import { Airbnb } from '../../interfaces/airbnb.interface';

@Component({
  selector: 'app-registro',
  templateUrl: './registro.component.html',
  styles: [
    `
      .form-check-input {
        width: 2em !important;
        height: 2em !important;
      }
    `,
  ],
})
export class RegistroComponent implements OnInit, OnDestroy {
  unidadesSubs$: Subscription | undefined;

  base64Image!: string;
  selectedImage!: string | ArrayBuffer | null;
  public procesandoAccion: boolean = false;
  file: File | undefined;
  onFileSelected(event: any) {
    this.file = event.target.files[0];
    if (this.file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        // console.log(e.target.result)
        this.base64Image = e.target.result;
        this.selectedImage = e.target.result;
      };
      reader.readAsDataURL(this.file);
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
    this.imagenWebcam.imageAsDataUrl;
    this.base64Image = this.imagenWebcam.imageAsDataUrl;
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
    this.imagenWebcam = imagenWebcam;
  }

  public cameraSwitched(dispositivoId: string): void {
    // console.log('Dispositivo Actual: ' + dispositivoId);
    this.dispositivoId = dispositivoId;
  }

  public get triggerObservable(): Observable<void> {
    return this.trigger.asObservable();
  }

  public get nextWebcamObservable(): Observable<boolean | string> {
    return this.siguienteWebcam.asObservable();
  }

  propietarios!: Propietario[];
  airBnb!: Airbnb[];

  airbnbForm: FormGroup = this.fb.group({
    departamento: [, [Validators.required]],
    nombres: [, [Validators.required]],
    apellidos: [, [Validators.required]],
    docIdentidad: [, [Validators.required]],
    telefono: [, [Validators.required]],
    correoElectronico: [''],
    familiar: [''],
    ifvehiculo: [false],
    foto: [''],
    placa: [{ value: null, disabled: true }],
    marca: [{ value: null, disabled: true }],
    color: [{ value: null, disabled: true }],
    titular: [false],
    propParqueo: [{ value: null, disabled: true }],
    nroParqueo: [{ value: null, disabled: true }],
    guardiaI: [this.userService.getUser(), [Validators.required]],
    ingreso: [''],
    salida: [''],
    bodega: [''],
  });

  num: string = '';

  capitalizarIniciales(texto: string): string {
    return texto
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
  guardar() {
    try {
      this.procesandoAccion = true;

      this.airbnbForm.value.foto = this.base64Image;
      this.airbnbForm.value.ingreso = format(new Date(), 'dd-MM-yyyy HH:mm');
      // this.unidadesService.addUnidades(this.airbnbForm.value);
      this.airbnbService.addAirbnb(this.airbnbForm.value);
      const mensaje = `Acaba de realizar su registro de *INGRESO* al air bnb el huesped: *${this.capitalizarIniciales(
        this.airbnbForm.value.nombres
      )} ${this.capitalizarIniciales(
        this.airbnbForm.value.apellidos
      )}* al departamento: *${this.airbnbForm.value.departamento}* en fecha: *${
        this.airbnbForm.value.ingreso
      }*`;
      const link = `https://wa.me/+591${this.num}?text=${encodeURI(mensaje)}`;
      window.open(link, '_blank');
      this.procesandoAccion = false;
      this.file = undefined;
      this.base64Image = '';
      this.airBnb = [];
      this.airbnbForm.reset({
        guardiaI: this.userService.getUser(),
        ifvehiculo: false,
      });
      // console.log('Guardado')
    } catch (e) {
      this.procesandoAccion = false;
    }
  }
  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private airbnbService: AirbnbService,
    private unidadesService: UnidadesService,
    private webcam: WebcamService,
    private sanitizer: DomSanitizer
  ) {}
  ngOnDestroy(): void {
    if (this.unidadesSubs$) this.unidadesSubs$.unsubscribe();
  }

  ngOnInit(): void {
    WebcamUtil.getAvailableVideoInputs().then(
      (mediaDevices: MediaDeviceInfo[]) => {
        this.multiplesCamarasDisponibles =
          mediaDevices && mediaDevices.length > 1;
      }
    );
    this.unidadesSubs$ = this.unidadesService
      .getPropietarios()
      .subscribe((propietarios) => {
        this.propietarios = propietarios;
      });
    this.airbnbForm.get('ifvehiculo')?.valueChanges.subscribe((value) => {
      if (value == false) {
        this.airbnbForm.get('placa')?.disable();
        this.airbnbForm.get('marca')?.disable();
        this.airbnbForm.get('color')?.disable();
        this.airbnbForm.get('nroParqueo')?.disable();
        this.airbnbForm.get('propParqueo')?.disable();
      } else {
        this.airbnbForm.get('placa')?.enable();
        this.airbnbForm.get('marca')?.enable();
        this.airbnbForm.get('color')?.enable();
        this.airbnbForm.get('nroParqueo')?.enable();
        this.airbnbForm.get('propParqueo')?.enable();
      }
    });
    this.airbnbForm.get('inquilino')?.valueChanges.subscribe((value) => {
      if (!value) this.airbnbForm.get('titular')?.disable();
      else this.airbnbForm.get('titular')?.enable();
    });
  }

  propietario() {
    if (this.airbnbForm.value.departamento != null) {
      const prop = this.propietarios.filter(
        (prop) => prop.departamento == this.airbnbForm.value.departamento
      );
      this.num = prop[0].telefono;
      return prop[0].nombres + ' ' + prop[0].apellidos;
    } else {
      return '';
    }
  }
  buscar() {
    // this.airbnbService
    //   .getAirbnbCi(this.airbnbForm.get('docIdentidad')!.value)
    //   .subscribe((registro) => {
    //     this.airBnb = registro;
    //   });
    // this.airbnbForm.patchValue({
    //   nombres: this.airBnb[0].nombres,
    //   apellidos: this.airBnb[0].apellidos,
    //   telefono: this.airBnb[0].telefono,
    //   correoElectronico: this.airBnb[0].correoElectronico,
    //   foto: this.airBnb[0].foto,
    //   familiar: this.airBnb[0].familiar,
    //   titular: this.airBnb[0].titular,
    //   placa: this.airBnb[0].placa,
    //   marca: this.airBnb[0].marca,
    //   color: this.airBnb[0].color,
    //   bodega: this.airBnb[0].bodega,
    //   nroParqueo: this.airBnb[0].nroParqueo,
    // });
    // this.base64Image = this.airBnb[0].foto;

    this.airbnbService
      .getAirbnbCi(this.airbnbForm.get('docIdentidad')!.value)
      .pipe(take(1))
      .subscribe({
        next: (registro) => {
          console.log('inicio next');
          this.airBnb = registro;
          console.log(this.airBnb);
          console.log('fin next');
        },
        error: (error) => {
          console.log('error: ' + error);
        },
        complete: () => {
          console.log('inicio complete');
          this.airbnbForm.patchValue({
            nombres: this.airBnb[0].nombres,
            apellidos: this.airBnb[0].apellidos,
            telefono: this.airBnb[0].telefono,
            correoElectronico: this.airBnb[0].correoElectronico,
            foto: this.airBnb[0].foto,
            familiar: this.airBnb[0].familiar,
            titular: this.airBnb[0].titular,
            placa: this.airBnb[0].placa,
            marca: this.airBnb[0].marca,
            color: this.airBnb[0].color,
            bodega: this.airBnb[0].bodega,
            nroParqueo: this.airBnb[0].nroParqueo,
          });
          this.base64Image = this.airBnb[0].foto;
          console.log('fin complete');
        },
      });
  }
}
