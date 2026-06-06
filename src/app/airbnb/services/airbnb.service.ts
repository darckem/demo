import { Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  addDoc,
  collectionData,
  query,
  where,
  doc,
  getDoc,
  updateDoc,
  or,
  and,
  getDocs,
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Airbnb } from '../interfaces/airbnb.interface';

@Injectable({
  providedIn: 'root',
})
export class AirbnbService {
  constructor(private firestore: Firestore) {}

  addAirbnb(airbnb: Airbnb) {
    const airbnbRef = collection(this.firestore, 'airbnb');
    return addDoc(airbnbRef, airbnb);
  }

  getAirbnb(): Observable<Airbnb[]> {
    // const q = query(collection(this.firestore, 'unidades'), where('edificio', '==', 'torre 1')) // consulta con query
    // const airbnbRef = collection(this.firestore, 'airbnb');
    const q = query(
      collection(this.firestore, 'airbnb'),
      or(where('salida', '==', ''), where('salida', '==', null))
    );
    return collectionData(q, { idField: 'id' }) as Observable<Airbnb[]>;
  }
  getAllAirbnb(): Observable<Airbnb[]> {
    console.log('all');
    // const q = query(collection(this.firestore, 'unidades'), where('edificio', '==', 'torre 1')) // consulta con query
    const airbnbRef = collection(this.firestore, 'airbnb');
    // const q = query(collection(this.firestore, 'airbnb'), where('salida', '==', ''))
    return collectionData(airbnbRef, { idField: 'id' }) as Observable<Airbnb[]>;
  }

  async getAllAirbnbSolo(): Promise<Airbnb[]> {
    const airbnbRef = collection(this.firestore, 'airbnb');
    const snapShot = await getDocs(airbnbRef);
    return snapShot.docs.map(
      (doc) => ({ id: doc.id, ...doc.data() } as Airbnb)
    );
  }

  salidaAirbnb(id: string, guardia: any, salida: string) {
    const docI = doc(this.firestore, 'airbnb', id);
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

  getAirbnbCi(ci: string): Observable<Airbnb[]> {
    const q = query(
      collection(this.firestore, 'airbnb'),
      and(
        where('docIdentidad', '>=', ci),
        where('docIdentidad', '<=', ci + '\uf8ff')
      )
    );
    return collectionData(q, { idField: 'id' }) as Observable<Airbnb[]>;
  }
}
