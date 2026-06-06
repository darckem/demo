import { Injectable } from '@angular/core';
import { Storage, getDownloadURL, ref, uploadBytes } from '@angular/fire/storage';


@Injectable({
  providedIn: 'root'
})
export class FotosService {

  constructor(private storage:Storage) { }

  async uploadImage(blob: Blob) {
    const refi = ref(this.storage, 'images')
    const uploadTask = await uploadBytes(refi, blob);
    const downloadUrl = await getDownloadURL(uploadTask.ref);
    return downloadUrl;
  }
}
