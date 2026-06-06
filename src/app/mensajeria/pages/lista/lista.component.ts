import { Component, OnDestroy, OnInit } from '@angular/core';
import { MensajeriaService } from '../../services/mensajeria.service';
import { Paquete } from '../../interfaces/mensajeria.interface';
import { UserService } from 'src/app/auth/services/user.service';
import { format } from 'date-fns';
import { environment } from 'src/environments/environment';
import { Subscription } from 'rxjs';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

declare var window: any;
@Component({
  templateUrl: './lista.component.html',
  styles: [``],
})
export class ListaComponent implements OnInit, OnDestroy {
  paquetes: Paquete[];
  paqueteSub$: Subscription | undefined;
  paquete: Paquete;
  condominio: string = environment.nombreCondominio;

  constructor(
    private mensajeriaService: MensajeriaService,
    private userService: UserService,
    private fb: FormBuilder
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
    this.paquetes = [
      {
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
      },
    ];
  }
  ngOnDestroy(): void {
    if (this.paqueteSub$) this.paqueteSub$.unsubscribe();
  }
  ngOnInit(): void {
    this.paqueteSub$ = this.mensajeriaService
      .getMensajesI()
      .subscribe((msjs) => {
        this.paquetes = msjs;
        console.log(this.paquetes);
      });
    this.formModalObs = new window.bootstrap.Modal(
      document.getElementById('obs')
    );
  }

  async entregarPaquete(id: string) {
    this.mensajeriaService
      .getMensajeById(id)
      .then((paquete: Paquete | null) => {
        try {
          if (paquete) {
            this.mensajeriaService.entregarMensaje(
              paquete.id!,
              format(new Date(), 'dd-MM-yyyy HH:mm'),
              this.userService.getUser(),
              'Entregado'
            );
            if (paquete.numeroRemitente) {
              const mensaje = `*${
                paquete.descripcion
              }* fue entregado en la recepción del *${this.condominio}*. A: *${
                paquete.nombreDestinatario
              }* en fecha: *${format(new Date(), 'dd-MM-yyyy HH:mm')}*`;
              const link = `https://wa.me/+591${
                paquete.numeroRemitente
              }?text=${encodeURI(mensaje)}`;
              window.open(link, '_blank');
            }

            if (paquete.numeroDestinatario) {
              const mensaje = `Usted recibió: *${
                paquete.descripcion
              }* en la recepción del *${this.condominio}*. De: *${
                paquete.nombreRemitente
              }* en fecha: *${format(new Date(), 'dd-MM-yyyy HH:mm')}*`;
              const link = `https://wa.me/+591${
                paquete.numeroDestinatario
              }?text=${encodeURI(mensaje)}`;
              window.open(link, '_blank');
            }

            const mensaje = `Se entregó: *${
              paquete.descripcion
            }* en la recepción del *${this.condominio}*. De: *${
              paquete.nombreRemitente
            }* para: *${paquete.nombreDestinatario}* en fecha: *${format(
              new Date(),
              'dd-MM-yyyy HH:mm'
            )}*`;
            const link = `https://wa.me/+591${
              paquete.numeroAdministrador
            }?text=${encodeURI(mensaje)}`;
            window.open(link, '_blank');
          } else {
            console.error('Paquete no encontrado');
          }
        } catch (error) {
          console.error('Error al entregar el paquete:', error);
        }
      });
  }

  formModalObs: any;

  formPaquete: FormGroup = this.fb.group({
    remitente: [{ value: '', disable: false }, [Validators.required]],
    destinatario: [{ value: '', disable: false }, [Validators.required]],
    fechaRecepcion: [{ value: '', disable: false }, [Validators.required]],
    descripcion: [{ value: '', disable: false }],
    estado: [{ value: '', disable: false }],
    observacion: [{ value: '' }],
  });

  modalObs(paquete: Paquete) {
    this.formPaquete.get('remitente')?.disable();
    this.formPaquete.get('destinatario')?.disable();
    this.formPaquete.get('fechaRecepcion')?.disable();
    this.formPaquete.get('descripcion')?.disable();
    this.formPaquete.get('estado')?.disable();
    this.formPaquete.get('observacion')?.enable();
    this.formPaquete.patchValue({
      remitente: paquete.nombreRemitente,
      destinatario: paquete.nombreDestinatario,
      fechaRecepcion: paquete.fechaRecepcion,
      descripcion: paquete.descripcion,
      estado: paquete.estado,
      observacion: '',
    });
    this.formModalObs.show();
    this.paquete = paquete;
  }

  addObs(paquete: Paquete) {
    let obs = (paquete.observaciones ?? '') + '\n';
    try {
      this.mensajeriaService.addObs(
        paquete.id!,
        obs + this.formPaquete.value.observacion
      );
      this.formPaquete.reset({
        remitente: { value: '', disabled: false },
        destinatario: { value: '', disabled: false },
        fechaRecepcion: { value: '', disabled: false },
        descrpcion: { value: '', disabled: false },
        estado: { value: '', disabled: false },
        observacion: { value: '', disabled: false },
      });
      this.formModalObs.hide();
    } catch (error) {
      console.log(error);
    }
  }

  // async entregarPaquete(id: string) {
  //   console.log('id');
  //   console.log(id);
  //   if (await this.mensajeriaService.getMensajeById(id)) {
  //     try {
  //       this.mensajeriaService.entregarMensaje(
  //         id,
  //         format(new Date(), 'dd-MM-yyyy HH:mm'),
  //         this.userService.getUser(),
  //         'Entregado'
  //       );
  //       const paquete = this.paquetes.filter((item) => (item.id = id));
  //       console.log(paquete[0]);
  //       if (paquete[0].numeroRemitente) {
  //         const mensaje = `*${
  //           paquete[0].descripcion
  //         }* fue entregado en la recepción del *${this.condominio}*. A: *${
  //           paquete[0].nombreDestinatario
  //         }* en fecha: *${format(new Date(), 'dd-MM-yyyy HH:mm')}*`;
  //         const link = `https://wa.me/+591${
  //           paquete[0].numeroRemitente
  //         }?text=${encodeURI(mensaje)}`;
  //         window.open(link, '_blank');
  //       }
  // if (paquete[0].numeroDestinatario) {
  //   const mensaje = `Usted recibió: *${
  //     paquete[0].descripcion
  //   }* en la recepción del *${this.condominio}*. De: *${
  //     paquete[0].nombreRemitente
  //   }* en fecha: *${format(new Date(), 'dd-MM-yyyy HH:mm')}*`;
  //   const link = `https://wa.me/+591${
  //     paquete[0].numeroDestinatario
  //   }?text=${encodeURI(mensaje)}`;
  //   window.open(link, '_blank');
  // }
  //       const mensaje = `Se entregó: *${
  //         paquete[0].descripcion
  //       }* en la recepción del *${this.condominio}*. De: *${
  //         paquete[0].nombreRemitente
  //       }* para: *${paquete[0].nombreDestinatario}* en fecha: *${format(
  //         new Date(),
  //         'dd-MM-yyyy HH:mm'
  //       )}*`;
  //       const link = `https://wa.me/+591${
  //         paquete[0].numeroAdministrador
  //       }?text=${encodeURI(mensaje)}`;
  //       window.open(link, '_blank');
  //     } catch (err) {
  //       console.log(err);
  //     }
  //   }

  //   // const mensaje = `Usted recibirá: *${this.paquete.descripcion}* en la recepción del *CONDOMINIO STANZA*. De: *${this.paquete.nombreRemitente}* en fecha: *${this.paquete.fechaRecepcion}*`;
  //   // const link = `https://wa.me/+591${
  //   //   this.paquete.numeroDestinatario
  //   // }?text=${encodeURI(mensaje)}`;
  //   // window.open(link, '_blank');
  // }
}
