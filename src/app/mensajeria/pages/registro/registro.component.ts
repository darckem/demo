import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MensajeriaService } from '../../services/mensajeria.service';
import { Paquete } from '../../interfaces/mensajeria.interface';
import { UserService } from 'src/app/auth/services/user.service';
import { format } from 'date-fns';
import { environment } from 'src/environments/environment';

@Component({
  templateUrl: './registro.component.html',
})
export class RegistroComponent {
  public procesandoAccion: boolean = false;
  paquete: Paquete;

  constructor(
    private fb: FormBuilder,
    private mensajeriaService: MensajeriaService,
    private userService: UserService
  ) {
    this.paquete = {
      id: '',
      fechaRecepcion: '',
      departamento: '',
      descripcion: '',
      estado: '',
      guardiaEntrega: '',
      nombreDestinatario: '',
      nombreRemitente: '',
      numeroDestinatario: '',
      numeroRemitente: '',
      fechaEntrega: '',
      guardiaRecepcion: '',
      observaciones: '',
    };
  }

  paqueteForm: FormGroup = this.fb.group({
    nombreDestinatario: [, [Validators.required]],
    nombreRemitente: [, [Validators.required]],
    nombreAdministrador: [
      { value: environment.nombreAdministrador, disabled: true },
    ],
    descripcion: [, [Validators.required]],
    estado: [, [Validators.required]],
    numeroRemitente: [],
    numeroAdministrador: [
      { value: environment.numeroAdministrador, disabled: true },
    ],
    numeroDestinatario: [],
  });

  capitalizarIniciales(texto: string): string {
    return texto
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  registrarPaquete() {
    this.procesandoAccion = true;
    this.paquete = {
      fechaRecepcion: format(new Date(), 'dd-MM-yyyy HH:mm'),
      descripcion: this.paqueteForm.value.descripcion!,
      estado: this.paqueteForm.value.estado!,
      nombreDestinatario: this.paqueteForm.value.nombreDestinatario!,
      nombreRemitente: this.paqueteForm.value.nombreRemitente!,
      nombreAdministrador: environment.nombreAdministrador,
      numeroDestinatario: this.paqueteForm.value.numeroDestinatario!,
      numeroRemitente: this.paqueteForm.value.numeroRemitente!,
      numeroAdministrador: environment.numeroAdministrador,
      fechaEntrega: '',
      guardiaRecepcion: this.userService.getUser(),
    };
    this.mensajeriaService
      .recibirMensaje(this.paquete)
      .then(() => {
        if (this.paquete.numeroDestinatario) {
          const mensaje = `Usted recibirá: *${this.paquete.descripcion}* en la recepción del *${environment.nombreCondominio}*. De: *${this.paquete.nombreRemitente}* en fecha: *${this.paquete.fechaRecepcion}*`;
          const link = `https://wa.me/+591${
            this.paquete.numeroDestinatario
          }?text=${encodeURI(mensaje)}`;
          window.open(link, '_blank');
        }
        if (this.paquete.numeroRemitente) {
          const mensaje = `Usted dejó: *${this.paquete.descripcion}* en la recepción del *${environment.nombreCondominio}*. para: *${this.paquete.nombreDestinatario}* en fecha: *${this.paquete.fechaRecepcion}*`;
          const link = `https://wa.me/+591${
            this.paquete.numeroRemitente
          }?text=${encodeURI(mensaje)}`;
          window.open(link, '_blank');
        }
        const mensaje = `En recepción se dejó: *${this.paquete.descripcion}* de: *${this.paquete.nombreRemitente}* para: *${this.paquete.nombreDestinatario}* en fecha: *${this.paquete.fechaRecepcion}*`;
        const link = `https://wa.me/+591${
          this.paquete.numeroAdministrador
        }?text=${encodeURI(mensaje)}`;
        window.open(link, '_blank');
        this.paqueteForm.reset({
          nombreAdministrador: {
            value: environment.nombreAdministrador,
            disabled: true,
          },
          numeroAdministrador: {
            value: environment.numeroAdministrador,
            disabled: true,
          },
        });
        // nombreAdministrador: [
        //   { value: 'Madison Romero Oliva', disabled: true },
        // ],
        // numeroAdministrador: [{ value: '75022480', disabled: true }],
        this.procesandoAccion = false;
      })
      .catch(() => {
        this.procesandoAccion = false;
      });
  }
}
