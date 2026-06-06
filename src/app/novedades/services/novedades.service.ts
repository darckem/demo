import { Injectable } from '@angular/core';
import {
  addDoc,
  collection,
  collectionData,
  doc,
  Firestore,
  getDoc,
  updateDoc,
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Novedades } from '../interfaces/novedades';

@Injectable({
  providedIn: 'root',
})
export class NovedadesService {
  constructor(private firestore: Firestore) {}
  nuevoEvento(evento: Novedades) {
    const eventoRef = collection(this.firestore, 'novedades');
    return addDoc(eventoRef, evento);
  }
  listarEventos(): Observable<Novedades[]> {
    const novedades = collection(this.firestore, 'novedades');
    return collectionData(novedades, { idField: 'id' }) as Observable<
      Novedades[]
    >;
  }
  async verEvento(id: string): Promise<Novedades> {
    const ref = doc(this.firestore, 'novedades', id);
    const docSnap = await getDoc(ref);
    if (!docSnap.exists()) {
      console.warn(`No se encontró el documento con ID: ${id}`);
      throw new Error();
    }
    return docSnap.data() as Novedades;
  }
  modificarEvento(id: string, solucion: string) {
    const ref = doc(this.firestore, 'novedades', id);
    const updateData = {
      solucion: solucion,
    };
    updateDoc(ref, updateData)
      .then(() => console.log(updateData))
      .catch((err) => console.log(err));
  }
  finalizarEvento(id: string, guardia: string) {
    const ref = doc(this.firestore, 'novedades', id);
    const updateData = {
      guardiaFin: guardia,
      estado: true,
    };
    updateDoc(ref, updateData)
      .then(() => console.log(updateData))
      .catch((err) => console.log(err));
  }
}
