import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UnidadesService } from '../../services/unidades.service';
import { Propietario } from '../../interfaces/unidades.interface';
import { format } from 'date-fns';

import { WebcamImage, WebcamInitError, WebcamUtil } from 'ngx-webcam';
import { Observable, Subject } from 'rxjs';
import { WebcamService } from 'src/app/shared/services/webcam.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

@Component({
  templateUrl: './residentes.component.html',
  styleUrls: ['./residentes.component.css'],
})
export class ResidentesComponent implements OnInit {
  base64Image: string = '';
  selectedImage!: string | ArrayBuffer | null;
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

  propietarios!: Propietario[];

  unidadesForm: FormGroup = this.fb.group({
    departamento: [, [Validators.required]],
    nombres: [, [Validators.required]],
    apellidos: [, [Validators.required]],
    docIdentidad: [, [Validators.required]],
    telefono: [, [Validators.required]],
    correoElectronico: [''],
    familiar: [''],
    inquilino: [false],
    ifvehiculo: [false],
    foto: [''],
    placa: [{ value: null, disabled: true }],
    marca: [{ value: null, disabled: true }],
    color: [{ value: null, disabled: true }],
    titular: [{ value: false, disabled: true }],
    propParqueo: [{ value: null, disabled: true }],
    nroParqueo: [{ value: null, disabled: true }],
    fechaIngreso: [''],
    fechaSalida: [''],
    bodega: [''],
  });

  guardar() {
    try {
      this.procesandoAccion = true;

      this.unidadesForm.value.foto = this.base64Image ? this.base64Image : '';
      this.unidadesService.addUnidades(this.unidadesForm.value);
      this.procesandoAccion = false;
      this.file = undefined;
      this.base64Image = '';
      this.unidadesForm.reset();
      console.log('Guardado');
    } catch (e) {
      this.procesandoAccion = false;
    }
  }
  constructor(
    private fb: FormBuilder,
    private unidadesService: UnidadesService,
    private webcam: WebcamService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    WebcamUtil.getAvailableVideoInputs().then(
      (mediaDevices: MediaDeviceInfo[]) => {
        this.multiplesCamarasDisponibles =
          mediaDevices && mediaDevices.length > 1;
      }
    );

    this.unidadesService.getPropietarios().subscribe((propietarios) => {
      this.propietarios = propietarios;
    });
    this.unidadesForm.get('ifvehiculo')?.valueChanges.subscribe((value) => {
      if (value == false) {
        this.unidadesForm.get('placa')?.disable();
        this.unidadesForm.get('marca')?.disable();
        this.unidadesForm.get('color')?.disable();
        this.unidadesForm.get('nroParqueo')?.disable();
        this.unidadesForm.get('propParqueo')?.disable();
      } else {
        this.unidadesForm.get('placa')?.enable();
        this.unidadesForm.get('marca')?.enable();
        this.unidadesForm.get('color')?.enable();
        this.unidadesForm.get('nroParqueo')?.enable();
        this.unidadesForm.get('propParqueo')?.enable();
      }
    });
    this.unidadesForm.get('inquilino')?.valueChanges.subscribe((value) => {
      if (!value) this.unidadesForm.get('titular')?.disable();
      else this.unidadesForm.get('titular')?.enable();
    });
  }

  propietario() {
    if (this.unidadesForm.value.departamento != null) {
      const nombre = this.propietarios.filter(
        (prop) => prop.departamento == this.unidadesForm.value.departamento
      );
      return nombre[0].nombres + ' ' + nombre[0].apellidos;
    } else {
      return '';
    }
  }
}
