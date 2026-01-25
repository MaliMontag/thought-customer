
import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { UsersService } from '../services/users.service';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { Users } from '../models/users.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './sign-in.html',
  styleUrls: ['./sign-in.css'],
})
export class SignIn implements OnInit {

  public signInForm: FormGroup = new FormGroup({
    'userName': new FormControl(""),
    'password': new FormControl("", Validators.required),
    'email': new FormControl("", Validators.required)
  })

  constructor(public _usersService: UsersService, private router: Router) { }
  ngOnInit(): void { }


 
signIn() {
  const loginData = {
    email: this.signInForm.value.email,
    password: this.signInForm.value.password,
  };

  this._usersService.signingIn(loginData).subscribe({
    next: (res) => {
      localStorage.setItem("userId", res.id);

      this.router.navigate(["/my-account"]);
       Swal.fire({
          title: " Hey!",
          text: "התחברת בהצלחה.",
          imageUrl: "assets/logo.png",
          imageWidth: 400,
          imageHeight: 200,
          imageAlt: "Custom image"
        });

    },
    error: (err) => {
       console.log("אני פהההה");
            if (err.status === 404) {
              Swal.fire({
                title: 'המייל לא מוכר',
                text: err.error, // הטקסט מה-Java: "המייל אינו רשום..."
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'להרשמה',
                cancelButtonText: 'נסה שוב'
              })
              .then((result) => {
                if (result.isConfirmed) this.router.navigate(['/sign-up']);
              }
            );
            }
    
            else if (err.status === 401) {
              // המקרה שהסיסמה שגויה
              Swal.fire('טעות בפרטים', err.error, 'error'); // הטקסט מה-Java: "הסיסמה אינה נכונה"
            }
            else if (err.status === 409) {
              Swal.fire('שגיאה', 'משתמש אחר כבר מחובר למערכת!', 'warning');
            }
            else {
              Swal.fire('שגיאה כללית', 'משהו השתבש בשרת, נסה שוב מאוחר יותר', 'error');
            }
            console.log("no no no");
    }
  });
}

}