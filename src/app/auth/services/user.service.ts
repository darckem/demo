import { Injectable } from '@angular/core';
import { Auth, browserSessionPersistence, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut} from '@angular/fire/auth';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  
  constructor(private auth: Auth,
              private router: Router) { }
  
  
  userRegister({ email, password }:any){
    return createUserWithEmailAndPassword(this.auth, email, password);
  }

  userLogin({email, password}:any){
    this.auth.setPersistence(browserSessionPersistence)
    .then(()=>{
      // const response = signInWithEmailAndPassword(this.auth, email, password);
      // console.log(this.auth.currentUser?.email);
        signInWithEmailAndPassword(this.auth, email, password)
                                  .then((userCredential)=>{
                                    console.log(userCredential)
                                    this.router.navigate(['/visitas/info']);
                                    console.log('entre')
                                  })
                                  .catch((err)=>{
                                    window.alert('usuario o contraseña invalidos');
                                  })

    })
    // .catch((err)=>{
    //   console.log(err);
    // });
  }

  logOut(){
    return signOut(this.auth);
  }

  // userFullRegister(user: Auth){
  //   const userRef = collection(this.firestore, 'Users');
  //   console.log(userRef)  
  //   return addDoc(userRef, user);

  // }

  // getUser(){
  //   // this.user.
  //   const visitasRef = collection(this.firestore, 'Users');
  //   return collectionData(visitasRef, { idField: 'uid' }) as Observable<Auth[]> ;
  
  // }

  getUser(){
    // console.log(this.auth.currentUser?.email)
    // console.log(this.auth.currentUser?.uid)
    // this.auth.
    const email = this.auth.currentUser?.email
    if (email != null) {
      const response:string = email
      return response
    }
    return ''
    // const response:string = this.auth!.currentUser!.email?.toString
    // return this.auth.currentUser!
  }

}
