import { Injectable } from '@angular/core';
import {
  Firestore,
  and,
  collection,
  getDocs,
  query,
  where,
} from '@angular/fire/firestore';
import { Propietario, Unidad } from '../unidades/interfaces/unidades.interface';
import { Airbnb } from '../airbnb/interfaces/airbnb.interface';
import { RegistroVisita } from '../visitas/interfaces/visitas.interface';

@Injectable({
  providedIn: 'root',
})
export class BusquedaService {
  constructor(private firestore: Firestore) {}

  async getPropietarios(llave: string, valor: string): Promise<Propietario[]> {
    const q = query(
      collection(this.firestore, 'propietario'),
      and(where(llave, '>=', valor), where(llave, '<=', valor + '\uf8ff'))
      // orderBy('fechaIngreso', 'desc')
    );
    const snapshot = await getDocs(q);
    console.log(snapshot.docs.map((doc) => doc.data() as Propietario));
    return snapshot.docs.map(
      (doc) => ({ id: doc.id, ...doc.data() } as Propietario)
    );
  }
  async getResidentes(llave: string, valor: string): Promise<Unidad[]> {
    const q = query(
      collection(this.firestore, 'unidades'),
      and(where(llave, '>=', valor), where(llave, '<=', valor + '\uf8ff'))
      // orderBy('fechaIngreso', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(
      (doc) => ({ id: doc.id, ...doc.data() } as Unidad)
    );
  }
  async getAirBnb(llave: string, valor: string): Promise<Airbnb[]> {
    const q = query(
      collection(this.firestore, 'airbnb'),
      and(where(llave, '>=', valor), where(llave, '<=', valor + '\uf8ff'))
      // orderBy('ingreso', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(
      (doc) => ({ id: doc.id, ...doc.data() } as Airbnb)
    );
  }
  async getIngresos(llave: string, valor: string): Promise<RegistroVisita[]> {
    const q = query(
      collection(this.firestore, 'registroVisita'),
      and(where(llave, '>=', valor), where(llave, '<=', valor + '\uf8ff'))
      // orderBy('ingreso', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(
      (doc) => ({ id: doc.id, ...doc.data() } as RegistroVisita)
    );
  }
}
