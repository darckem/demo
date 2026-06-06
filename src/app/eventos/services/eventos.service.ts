import { Injectable } from '@angular/core';
import {
  addDoc,
  collection,
  collectionData,
  doc,
  Firestore,
  getDocs,
  or,
  query,
  updateDoc,
  where,
} from '@angular/fire/firestore';
import { Reserva } from '../interfaces/reserva.interface';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EventosService {
  constructor(private firestore: Firestore) {}

  //! recepción de eventos
  reservaEvento(reserva: Reserva) {
    const reservaRef = collection(this.firestore, 'reservas');
    return addDoc(reservaRef, reserva);
  }

  async getEventos() {
    const q = query(collection(this.firestore, 'reservas'));
    const snapShot = await getDocs(q);
    return snapShot.docs.map((doc) => doc.data() as Reserva);
  }

  getReservas(): Observable<Reserva[]> {
    const q = query(
      collection(this.firestore, 'reservas'),
      or(where('fin', '==', ''), where('fin', '==', null))
    );
    return collectionData(q, { idField: 'id' }) as Observable<Reserva[]>;
  }
  iniciarEvento(id: string, inicio: string) {
    const reservaRef = doc(this.firestore, 'reservas', id);
    const updateData = {
      inicio: inicio,
    };
    updateDoc(reservaRef, updateData)
      .then(() => console.log(updateData))
      .catch((err) => console.log(err));
  }
  finalizarEvento(id: string, fin: string) {
    const reservaRef = doc(this.firestore, 'reservas', id);
    const updateData = {
      fin: fin,
    };
    updateDoc(reservaRef, updateData)
      .then(() => console.log(updateData))
      .catch((err) => console.log(err));
  }
}
