import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { format } from 'date-fns';
import { VisitasService } from '../../services/visitas.service';
import { Visitas } from '../../interfaces/visitas.interface';
import {
  FiltroPUA,
  Propietario,
  Unidad,
} from 'src/app/unidades/interfaces/unidades.interface';
import { UserService } from 'src/app/auth/services/user.service';
import { Observable, Subject } from 'rxjs';
import { WebcamImage, WebcamInitError, WebcamUtil } from 'ngx-webcam';
import { Airbnb } from 'src/app/airbnb/interfaces/airbnb.interface';

declare var window: any;
@Component({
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
export class RegistroComponent implements OnInit {
  base64Image!: string;
  selectedImage!: string | ArrayBuffer | null;
  public procesandoAccion: boolean = false;
  file: File | undefined;
  onFileSelected(event: any) {
    this.file = event.target.files[0];
    if (this.file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.selectedImage = e.target.result;
        this.base64Image = e.target.result;
        this.imagenWebcam = undefined;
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
  public imagenWebcam: WebcamImage | undefined;

  // Cada Trigger para una nueva captura o foto
  public trigger: Subject<void> = new Subject<void>();

  // Cambiar a la siguiente o anterior cámara
  private siguienteWebcam: Subject<boolean | string> = new Subject<
    boolean | string
  >();

  public triggerCaptura(): void {
    this.trigger.next();
    this.imagenWebcam!.imageAsDataUrl;
    this.base64Image = this.imagenWebcam!.imageAsDataUrl;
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

  formModal: any;

  residente!: Unidad;
  visita!: Visitas;
  visitas!: Visitas[];
  unidades!: Unidad[];
  unidadesFiltro!: FiltroPUA[];
  propietarios!: Propietario[];
  propietariosFiltro!: FiltroPUA[];
  airBnbs!: Airbnb[];
  airBnbsFiltro!: FiltroPUA[];
  listaFiltro!: FiltroPUA[];

  constructor(
    private fb: FormBuilder,
    private visitasService: VisitasService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    WebcamUtil.getAvailableVideoInputs().then(
      (mediaDevices: MediaDeviceInfo[]) => {
        this.multiplesCamarasDisponibles =
          mediaDevices && mediaDevices.length > 1;
      }
    );

    this.formModal = new window.bootstrap.Modal(
      document.getElementById('myModal')
    );

    this.registroVForm.get('ifvehiculo')?.valueChanges.subscribe((value) => {
      if (value == false) {
        this.registroVForm.get('placa')?.disable();
        this.registroVForm.get('marca')?.disable();
        this.registroVForm.get('color')?.disable();
        this.registroVForm.get('numero')?.disable();
        this.registroVForm.get('parqueadero')?.disable();
      } else {
        this.registroVForm.get('placa')?.enable();
        this.registroVForm.get('marca')?.enable();
        this.registroVForm.get('color')?.enable();
        this.registroVForm.get('parqueadero')?.enable();
        this.registroVForm.get('numero')?.enable();
      }
    });
  }

  openFormModal() {
    this.formModal.show();
  }

  visitaForm: FormGroup = this.fb.group({
    documento: ['', [Validators.required]],
    nombres: ['', [Validators.pattern(/^[A-Za-zñÑ ]+$/), Validators.required]],
    apellidos: [, [Validators.pattern(/^[A-Za-zñÑ ]+$/), Validators.required]],
    tipo: ['', [Validators.required]],
    direccion: [''],
    telefono: ['', [Validators.required]],
    foto: [''],
    fecha: [''],
  });

  reset() {
    this.visitaForm.reset();
    this.base64Image = '';
  }

  guardarVisita() {
    this.procesandoAccion = true;
    try {
      this.visitaForm.value.fecha = format(new Date(), 'dd-MM-yyyy');
      this.visitaForm.value.foto = this.base64Image ? this.base64Image : '';
      this.visitasService.addVisitas(this.visitaForm.value);
      this.file = undefined;
      this.procesandoAccion = false;
      this.base64Image = '';
      this.visitaForm.reset();
      this.formModal.hide();
    } catch (e) {
      console.error('Error al guardar visita:', e);
      this.procesandoAccion = false;
    }
  }

  registroVForm: FormGroup = this.fb.group({
    // nombresV:[,[Validators.required]],
    // apellidosV:[,[Validators.required]],
    documentoV: ['', [Validators.required]],
    departamento: [{ value: null, disabled: true }, [Validators.required]],
    ifvehiculo: [false],
    placa: [{ value: null, disabled: true }],
    marca: [{ value: null, disabled: true }],
    color: [{ value: null, disabled: true }],
    numero: [{ value: null, disabled: true }],
    parqueadero: [{ value: null, disabled: true }],
    // telefonoV:[,[Validators.required]],
    // ingreso:[format(new Date(), 'dd/MM/yyyy HH:mm'),[Validators.required]],
    salida: [],
    guardiaI: [this.userService.getUser(), [Validators.required]],
    // guardiaS:[],
    // nombres:[,[Validators.required]],
    // apellidos:[,[Validators.required]],
    documento: ['', [Validators.required]],
    // telefono:[,[Validators.required]],
    motivo: [],
    obs: [],
  });

  private _cachedDepto: string = '';
  private _lastDocumento: string = '';

  depto() {
    const currentDocumento = this.registroVForm.get('documento')?.value || '';

    // Si el documento no ha cambiado, retornar el valor cacheado
    if (currentDocumento === this._lastDocumento) {
      return this._cachedDepto;
    }

    // Actualizar el último documento procesado
    this._lastDocumento = currentDocumento;

    if (currentDocumento.length > 10) {
      const doc = currentDocumento.split(' - ');
      this._cachedDepto = doc[doc.length - 1] || '';
      return this._cachedDepto;
    }

    this._cachedDepto = '';
    return '';
  }

  private _cachedImageUrl: string = '';
  private _lastDocumentoV: string = '';

  image() {
    const currentDocumentoV = this.registroVForm.get('documentoV')?.value || '';

    // Si el documento no ha cambiado, retornar el valor cacheado
    if (currentDocumentoV === this._lastDocumentoV) {
      return this._cachedImageUrl;
    }

    // Actualizar el último documento procesado
    this._lastDocumentoV = currentDocumentoV;

    if (currentDocumentoV.length > 10 && this.visitas?.length) {
      const doc = currentDocumentoV.split(' ');
      const src = this.visitas.find((src) => src.documento === doc[0]);
      this._cachedImageUrl = src?.foto || '';
      return this._cachedImageUrl;
    }

    this._cachedImageUrl = '';
    return '';
  }

  registrarVisita() {
    this.procesandoAccion = true;
    const docv = this.registroVForm.value.documentoV.split(' ');
    const doc = this.registroVForm.value.documento.split(' - ');

    const visit = this.visitas.find((vis) => vis.documento == docv[0]);
    const unid = this.listaFiltro.find((uni) => uni.ci == doc[0]);

    if (!visit || !unid) {
      alert('No se encontró la información del visitante o del residente');
      this.procesandoAccion = false;
      return;
    }

    this.registroVForm.value.nombresV = visit.nombres;
    this.registroVForm.value.apellidosV = visit.apellidos;
    this.registroVForm.value.telefonoV = visit.telefono;
    this.registroVForm.value.nombres = unid.nombres;
    this.registroVForm.value.departamento = unid.departamento;
    this.registroVForm.value.apellidos = unid.apellidos;
    this.registroVForm.value.telefono = unid.telefono;
    this.registroVForm.value.ingreso = format(new Date(), 'dd-MM-yyyy HH:mm');
    this.registroVForm.value.documentoV = docv[0];
    this.registroVForm.value.documento = unid.ci;

    if (!this.registroVForm.value.ifvehiculo) {
      this.registroVForm.value.marca = null;
      this.registroVForm.value.color = null;
      this.registroVForm.value.parqueadero = null;
      this.registroVForm.value.placa = null;
      this.registroVForm.value.numero = null;
    }

    const response = this.visitasService.registrarVisita(
      this.registroVForm.value
    );

    if (response != null) {
      console.log('entra response');
      console.log(this.registroVForm.value.ingreso);
      this.procesandoAccion = false;
      this.registroVForm.reset({
        guardiaI: this.userService.getUser(),
        ifvehiculo: false,
      });
      this.base64Image = '';
      this.visitas = [];
      this.listaFiltro = [];
    }
  }
  strtoDate(date: string): Date {
    console.log('strtoDate');
    return new Date(date);
  }

  async buscarV() {
    this.visitas = await this.visitasService.getPersonas(
      this.registroVForm.get('documentoV')!.value
    );
  }

  async buscarD() {
    const searchTerm = this.registroVForm.get('documento')!.value;
    if (!searchTerm || searchTerm.includes(' - ')) {
      this.unidadesFiltro = [];
      this.propietariosFiltro = [];
      this.airBnbsFiltro = [];
      this.listaFiltro = [];
      return;
    }

    try {
      // Obtener residentes
      const residentes = await this.visitasService.getResidentes(searchTerm);
      this.unidadesFiltro = residentes
        .filter((reg) => reg.fechaSalida == null || reg.fechaSalida == '')
        .map((reg) => ({
          id: reg.id!,
          nombres: reg.nombres,
          apellidos: reg.apellidos,
          ci: reg.docIdentidad,
          departamento: reg.departamento,
          telefono: reg.telefono,
          salida: reg.fechaSalida,
        }));

      // Obtener propietarios
      const propietarios = await this.visitasService.getPropietarios(
        searchTerm
      );
      this.propietariosFiltro = propietarios
        .filter((reg) => reg.fechaSalida == null || reg.fechaSalida == '')
        .map((reg) => ({
          id: reg.id!,
          nombres: reg.nombres,
          apellidos: reg.apellidos,
          ci: reg.doc,
          departamento: reg.departamento,
          telefono: reg.telefono,
          salida: reg.fechaSalida,
        }));

      // Obtener airbnbs
      const airbnbs = await this.visitasService.getAirbnbs(searchTerm);
      this.airBnbsFiltro = airbnbs
        .filter((reg) => reg.salida == null || reg.salida == '')
        .map((reg) => ({
          id: reg.id!,
          nombres: reg.nombres,
          apellidos: reg.apellidos,
          ci: reg.docIdentidad,
          departamento: reg.departamento,
          telefono: reg.telefono,
          salida: reg.salida,
        }));

      // Concatenar todos los resultados
      this.listaFiltro = [
        ...this.unidadesFiltro,
        ...this.propietariosFiltro,
        ...this.airBnbsFiltro,
      ];
    } catch (e) {
      console.error('Error en la búsqueda:', e);
      this.unidadesFiltro = [];
      this.propietariosFiltro = [];
      this.airBnbsFiltro = [];
      this.listaFiltro = [];
    }
  }
}
