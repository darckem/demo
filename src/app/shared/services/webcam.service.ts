import { Injectable } from '@angular/core';
import { Storage, ref, uploadBytes, getDownloadURL } from '@angular/fire/storage'
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WebcamService {

  url:string;

  constructor(private storage: Storage) {
    this.url = '';
   }

  base64toFile(base64Data:string, filename:string):File{
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: "image/png" });
    return new File([blob], filename, { type: "image/png" });
  }

  async uploadImage(file: File):Promise<string>{
    const imgRef = ref(this.storage, `images/${file.name}`);
    const resp = await uploadBytes(imgRef, file)
    return await getDownloadURL(resp.ref)
  }

  // uploadImage(file: File) {
  //   const imgRef = ref(this.storage, `images/${file.name}`);
  //   uploadBytes(imgRef, file)
  //     .then(async response => {
  //       this.url = await getDownloadURL(response.ref)
  //       // getDownloadURL(imgRef)
  //       console.log(this.url)
  //       // this.getImages();
  //     })
  //     .catch(error => console.log(error))
  // }
}
