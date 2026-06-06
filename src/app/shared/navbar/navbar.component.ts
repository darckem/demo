import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from 'src/app/auth/services/user.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styles: [
    `
      .dropend .dropdown-toggle {
        margin-left: 1em;
      }

      .dropend:hover > .dropdown-menu {
        display: block;
        margin-top: 0.125em;
        margin-left: 0.125em;
      }
      @media screen and (min-width: 769px) {
        .dropend:hover > .dropdown-menu {
          position: absolute;
          top: 0;
          left: 100%;
        }
        .dropend .dropdown-toggle {
          margin-left: 0.5em;
        }
      }
    `,
  ],
})
export class NavbarComponent {
  constructor(private user: UserService, private router: Router) {}

  salir() {
    this.user
      .logOut()
      .then(() => {
        this.router.navigate(['/auth/login']);
      })
      .catch((err) => {
        console.log(err);
      });
  }

  getUsr() {
    const email = this.user.getUser();
    const nombre = email.split('@')[0];
    return nombre;
  }
}
