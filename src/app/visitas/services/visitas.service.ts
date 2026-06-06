import { Injectable } from '@angular/core';
import {
  Firestore,
  addDoc,
  collection,
  collectionData,
  where,
  doc,
  updateDoc,
  or,
  and,
  query,
  getDocs,
} from '@angular/fire/firestore';
import { RegistroVisita, Visitas } from '../interfaces/visitas.interface';
import { map, Observable } from 'rxjs';
import { Airbnb } from 'src/app/airbnb/interfaces/airbnb.interface';
import {
  Propietario,
  Unidad,
} from 'src/app/unidades/interfaces/unidades.interface';

@Injectable({
  providedIn: 'root',
})
export class VisitasService {
  constructor(private firestore: Firestore) {}

  addVisitas(visitas: Visitas) {
    const visitasRef = collection(this.firestore, 'visitas');
    return addDoc(visitasRef, visitas);
  }

  getVisitas(): Observable<Visitas[]> {
    const visitasRef = collection(this.firestore, 'visitas');
    return collectionData(visitasRef, { idField: 'id' }) as Observable<
      Visitas[]
    >;
  }

  buscarVisita(ci: string): Observable<Visitas | undefined> {
    const q = query(
      collection(this.firestore, 'visitas'),
      where('documento', '==', ci)
    );
    return collectionData(q, { idField: 'id' }).pipe(
      map((results) => results[0] as Visitas)
    );
  }

  // deletePlace(place: Place) {
  //   const placeDocRef = doc(this.firestore, `places/${place.id}`);
  //   return deleteDoc(placeDocRef);
  // }

  registrarVisita(registro: RegistroVisita) {
    const visitasRef = collection(this.firestore, 'registroVisita');
    return addDoc(visitasRef, registro);
  }

  async getVisitantesUnaVez() {
    const q = query(collection(this.firestore, 'registroVisita'));
    const snapShot = await getDocs(q);
    return snapShot.docs.map((doc) => doc.data() as RegistroVisita);
  }

  getVisitantes(): Observable<RegistroVisita[]> {
    // const q = query(collection(this.firestore, 'registroVisita'), where('salida', '==', null))
    const q = query(collection(this.firestore, 'registroVisita'));
    // const visitasRef = collection(this.firestore, 'registroVisita');
    return collectionData(q, { idField: 'id' }) as Observable<RegistroVisita[]>;
  }

  updateVisita(id: string, visita: RegistroVisita) {
    const docRef = doc(this.firestore, 'visitas', id);
    return updateDoc(docRef, { ...visita });
  }

  getVisitantesI(): Observable<RegistroVisita[]> {
    // const q = query(collection(this.firestore, 'unidades'), where('edificio', '==', 'torre 1')) // consulta con query
    // const airbnbRef = collection(this.firestore, 'airbnb');
    const q = query(
      collection(this.firestore, 'registroVisita'),
      or(where('salida', '==', ''), where('salida', '==', null))
    );
    return collectionData(q, { idField: 'id' }) as Observable<RegistroVisita[]>;
  }

  //PRUEBA

  getAllVisitas(): Observable<Visitas[]> {
    const ref = collection(this.firestore, 'visitas');
    return collectionData(ref, { idField: 'id' }) as Observable<Visitas[]>;
  }

  downloadVisitasJSON() {
    this.getAllVisitas().subscribe((visitas) => {
      const jsonData = JSON.stringify(visitas, null, 2); // bien formateado
      console.log(jsonData);
      const blob = new Blob([jsonData], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'visitas.json';
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }

  getAllVisitantes(): Observable<RegistroVisita[]> {
    const ref = collection(this.firestore, 'registroVisita');
    return collectionData(ref, { idField: 'id' }) as Observable<
      RegistroVisita[]
    >;
  }

  downloadVisitantesJSON() {
    this.getAllVisitantes().subscribe((visitantes) => {
      const jsonData = JSON.stringify(visitantes, null, 2); // bien formateado
      console.log(jsonData);
      const blob = new Blob([jsonData], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = 'visitantes.json';
      a.click();

      window.URL.revokeObjectURL(url);
    });
  }
  //PRUEBA

  registrarSalidaV(id: string, guardia: any, salida: string) {
    const docI = doc(this.firestore, 'registroVisita', id);
    const updateData = {
      guardiaS: guardia,
      salida: salida,
    };
    updateDoc(docI, updateData)
      .then(() => {
        console.log(updateData);
      })
      .catch((err) => {
        console.log(err);
      });
  }

  // getVisitasDay():Observable<RegistroVisita[]>{
  //   const q = query(collection(this.firestore, 'visitas'), where('ingreso', '==', '03/10/2023 16:34')) // consulta con query
  //   // const unidadesRef = collection(this.firestore, 'unidades');
  //   console.log('1')
  //   const response = collectionData(q, { idField: 'id' }) as Observable<RegistroVisita[]>;
  //   console.log(response)
  //   console.log('2')
  //   return response
  // }

  async getPersonas(ci: string): Promise<Visitas[]> {
    const q = query(
      collection(this.firestore, 'visitas'),
      and(where('documento', '>=', ci), where('documento', '<=', ci + '\uf8ff'))
    );
    const snapShot = await getDocs(q);
    return snapShot.docs.map(
      (doc) => ({ id: doc.id, ...doc.data() } as Visitas)
    );
  }

  async getPropietarios(depto: string): Promise<Propietario[]> {
    const q = query(
      collection(this.firestore, 'propietario'),
      and(
        where('departamento', '>=', depto),
        where('departamento', '<=', depto + '\uf8ff')
      )
    );
    const snapShot = await getDocs(q);
    return snapShot.docs.map(
      (doc) => ({ id: doc.id, ...doc.data() } as Propietario)
    );
  }

  async getResidentes(depto: string): Promise<Unidad[]> {
    const q = query(
      collection(this.firestore, 'unidades'),
      and(
        where('departamento', '>=', depto),
        where('departamento', '<=', depto + '\uf8ff')
      )
    );
    const snapShot = await getDocs(q);
    return snapShot.docs.map(
      (doc) => ({ id: doc.id, ...doc.data() } as Unidad)
    );
  }

  async getAirbnbs(depto: string): Promise<Airbnb[]> {
    const q = query(
      collection(this.firestore, 'airbnb'),
      and(
        where('departamento', '>=', depto),
        where('departamento', '<=', depto + '\uf8ff')
      )
    );
    const snapShot = await getDocs(q);
    return snapShot.docs.map(
      (doc) => ({ id: doc.id, ...doc.data() } as Airbnb)
    );
  }
}
