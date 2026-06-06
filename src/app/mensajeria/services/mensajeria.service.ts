import { Injectable } from '@angular/core';
import {
  Firestore,
  addDoc,
  collection,
  collectionData,
  doc,
  getDoc,
  getDocs,
  or,
  query,
  updateDoc,
  where,
} from '@angular/fire/firestore';
import { Paquete } from '../interfaces/mensajeria.interface';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MensajeriaService {
  constructor(private firestore: Firestore) {}

  //! recepción de mensajes
  recibirMensaje(paquete: Paquete) {
    const mensajeRef = collection(this.firestore, 'mensajeria');
    return addDoc(mensajeRef, paquete);
  }

  //TODO: Cambiar en los otros puntos
  async getMensajeById(id: string): Promise<Paquete | null> {
    const ref = doc(this.firestore, 'mensajeria', id);
    const docSnap = await getDoc(ref);
    if (!docSnap.exists()) {
      console.warn(`No se encontró el documento con ID: ${id}`);
      return null;
    }
    const data = docSnap.data();
    return {
      id,
      fechaRecepcion: data?.['fechaRecepcion'] || '',
      departamento: data?.['departamento'] || '',
      descripcion: data?.['descripcion'] || '',
      estado: data?.['estado'] || '',
      guardiaEntrega: data?.['guardiaEntrega'] || '',
      nombreDestinatario: data?.['nombreDestinatario'] || '',
      nombreRemitente: data?.['nombreRemitente'] || '',
      numeroDestinatario: data?.['numeroDestinatario'] || '',
      numeroRemitente: data?.['numeroRemitente'] || '',
      numeroAdministrador: data?.['numeroAdministrador'] || '',
      fechaEntrega: data?.['fechaEntrega'] || '',
      guardiaRecepcion: data?.['guardiaRecepcion'] || '',
    };
  }

  getMensajesI(): Observable<Paquete[]> {
    // const q = query(collection(this.firestore, 'unidades'), where('edificio', '==', 'torre 1')) // consulta con query
    // const airbnbRef = collection(this.firestore, 'airbnb');
    const q = query(
      collection(this.firestore, 'mensajeria'),
      or(where('fechaEntrega', '==', ''), where('fechaEntrega', '==', null))
    );
    return collectionData(q, { idField: 'id' }) as Observable<Paquete[]>;
  }

  //! lista de mensajes
  getMensajes(): Observable<Paquete[]> {
    const mensajeRef = collection(this.firestore, 'mensajeria');
    return collectionData(mensajeRef, { idField: 'id' }) as Observable<
      Paquete[]
    >;
  }

  //! entrega de mensajes
  entregarMensaje(
    id: string,
    fechaEntrega: string,
    guardiaEntrega: string,
    estado: string
  ) {
    const mensajeRef = doc(this.firestore, 'mensajeria', id);
    const updateData = {
      fechaEntrega: fechaEntrega,
      guardiaEntrega: guardiaEntrega,
      estado: estado,
    };
    updateDoc(mensajeRef, updateData)
      .then(() => console.log(updateData))
      .catch((err) => console.log(err));
  }
  addObs(id: string, obs: string) {
    const mensajeRef = doc(this.firestore, 'mensajeria', id);
    const updateData = {
      observaciones: obs,
    };
    updateDoc(mensajeRef, updateData)
      .then(() => console.log(updateData))
      .catch((err) => console.log(err));
  }

  async getCorrespondencia() {
    const q = query(collection(this.firestore, 'mensajeria'));
    const snapShot = await getDocs(q);
    return snapShot.docs.map((doc) => doc.data() as Paquete);
  }
}
