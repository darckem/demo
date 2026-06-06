import { Component } from '@angular/core';
import { UserService } from '../../services/user.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {

  constructor(private userService:UserService,
              private fb:FormBuilder,
              private router:Router){}

  registerForm:FormGroup = this.fb.group({
    email:[],
    password:[]
  })

  registrarUsuario(){
    this.userService.userRegister(this.registerForm.value)
    .then(response =>{
      console.log(response);
      this.router.navigate(['/auth/login'])
    })
    .catch(err =>{
      console.log(err);
    });
  }
}
