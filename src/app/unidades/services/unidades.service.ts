import { Injectable } from '@angular/core';

import { Observable } from 'rxjs';

import {
  Firestore,
  collection,
  addDoc,
  collectionData,
  doc,
  query,
  where,
  updateDoc,
  or,
  orderBy,
  getDocs,
} from '@angular/fire/firestore';

import { Parqueo, Propietario, Unidad } from '../interfaces/unidades.interface';

@Injectable({
  providedIn: 'root',
})
export class UnidadesService {
  constructor(private firestore: Firestore) {}

  addUnidades(unidades: Unidad) {
    const unidadesRef = collection(this.firestore, 'unidades');
    return addDoc(unidadesRef, unidades);
  }

  getUnidades(): Observable<Unidad[]> {
    const q = query(
      collection(this.firestore, 'unidades'),
      orderBy('departamento', 'asc')
    ); // consulta con query
    // const unidadesRef = collection(this.firestore, 'unidades');
    return collectionData(q, { idField: 'id' }) as Observable<Unidad[]>;
  }

  async getUnidadesSolo() {
    const q = query(
      collection(this.firestore, 'unidades'),
      orderBy('departamento', 'asc')
    );
    const snapShot = await getDocs(q);
    return snapShot.docs.map(
      (doc) => ({ id: doc.id, ...doc.data() } as Unidad)
    );
  }

  // PRUEBAS
  getAllUnidades(): Observable<Unidad[]> {
    const unidadesRef = collection(this.firestore, 'unidades');
    return collectionData(unidadesRef, { idField: 'id' }) as Observable<
      Unidad[]
    >;
  }

  downloadUnidadesJSON() {
    this.getAllUnidades().subscribe((unidades) => {
      const jsonData = JSON.stringify(unidades, null, 2); // bien formateado
      console.log(jsonData);
      const blob = new Blob([jsonData], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = 'unidades.json';
      a.click();

      window.URL.revokeObjectURL(url);
    });
  }

  getAllPropietarios(): Observable<Propietario[]> {
    const propietarioRef = collection(this.firestore, 'propietario');
    return collectionData(propietarioRef, { idField: 'id' }) as Observable<
      Propietario[]
    >;
  }

  downloadPropietariosJSON() {
    this.getAllPropietarios().subscribe((propietarios) => {
      const jsonData = JSON.stringify(propietarios, null, 2); // bien formateado
      console.log(jsonData);
      const blob = new Blob([jsonData], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = 'propietarios.json';
      a.click();

      window.URL.revokeObjectURL(url);
    });
  }

  getAllParqueos(): Observable<Parqueo[]> {
    const parqueoRef = collection(this.firestore, 'parqueos');
    return collectionData(parqueoRef, { idField: 'id' }) as Observable<
      Parqueo[]
    >;
  }

  downloadParqueosJSON() {
    this.getAllParqueos().subscribe((parqueos) => {
      const jsonData = JSON.stringify(parqueos, null, 2); // bien formateado
      console.log(jsonData);
      const blob = new Blob([jsonData], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = 'parqueos.json';
      a.click();

      window.URL.revokeObjectURL(url);
    });
  }
  // PRUEBAS

  addParqueo(parqueo: Parqueo) {
    const parqueoRef = collection(this.firestore, 'parqueos');
    return addDoc(parqueoRef, parqueo);
  }

  getParqueos(): Observable<Parqueo[]> {
    const parqueoRef = collection(this.firestore, 'parqueos');
    // const q = query(collection(this.firestore, 'parqueo'), where('numero', '==', numero ));
    return collectionData(parqueoRef, { idField: 'id' }) as Observable<
      Parqueo[]
    >;
  }

  updatePropietario(id: string, propietario: Propietario) {
    //probar esta funcionalidad
    const docRef = doc(this.firestore, 'propietario', id);
    return updateDoc(docRef, { ...propietario });
  }

  updateResidente(id: string, residente: Unidad) {
    //probar esta funcionalidad
    const docRef = doc(this.firestore, 'unidades', id);
    return updateDoc(docRef, { ...residente });
  }

  addPropietario(propietario: Propietario) {
    const propietarioRef = collection(this.firestore, 'propietario');
    return addDoc(propietarioRef, propietario);
  }

  // getPropietarios(): Observable<Propietario[]> {
  //   const ref = query(
  //     collection(this.firestore, 'propietario'),
  //     orderBy('fechaIngreso', 'desc')
  //   );
  //   return collectionData(ref, { idField: 'id' }) as Observable<Propietario[]>;
  // }

  getPropietarios(): Observable<Propietario[]> {
    const propietarioRef = query(
      collection(this.firestore, 'propietario'),
      or(where('fechaSalida', '==', ''), where('fechaSalida', '==', null)),
      orderBy('departamento', 'asc')
    );
    return collectionData(propietarioRef, { idField: 'id' }) as Observable<
      Propietario[]
    >;
  }

  // async getPropietario(docu: string): Promise<Observable<Propietario>> {
  //   const docRef = doc(this.firestore, 'propietario', docu); // Fix this line
  //   // const docSnap = await getDoc(docRef);
  //   return getDoc(docRef) as unknown as Observable<Propietario>;
  // }
  // async getPropById(id: string):Propietario{
  //   const docRef = doc(this.firestore, 'propietario', id);
  //   const docSnap = await getDoc(docRef)
  //   return docSnap.data();
  //   // const docRef = doc(this.firestore, 'propietario', depto); // Fix this line
  //   // const docRef = collection(this.firestore, 'propietario')
  //   // const res = doc(docRef)
  //   // const docSnap = await getDoc(docRef);

  //   // const querySnapshot = await getDocs(docRef);
  //   // querySnapshot.forEach((doc) => {
  //   //   console.log('doc.data()');
  //   //   console.log(doc.data());
  //   //   return doc.data()
  //   // });
  // }
}
