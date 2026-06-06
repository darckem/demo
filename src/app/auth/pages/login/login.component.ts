import { Component } from '@angular/core';
import { UserService } from '../../services/user.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {

  constructor(private userService: UserService,
              private fb:FormBuilder,
              private router:Router){}

  loginForm:FormGroup = this.fb.group({
    email:[],
    password:[]
  });

  loginUser(){
    this.userService.userLogin(this.loginForm.value)
  }

  registroPage(){
    this.router.navigate(['auth/register'])
  }
}
