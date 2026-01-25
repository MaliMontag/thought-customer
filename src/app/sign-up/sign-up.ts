import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UsersService } from '../services/users.service';
import { Router } from '@angular/router';
import { error } from 'console';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-sign-up',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './sign-up.html',
  styleUrl: './sign-up.css',
})
export class SignUp implements OnInit {

  selectedFile: File | null = null;

  public signUpForm: FormGroup = new FormGroup({
    'userName': new FormControl("", Validators.required),
    'password': new FormControl("", [
    Validators.required, 
    Validators.minLength(8),
        Validators.maxLength(100),

    // ה-Regex מה-Java שלך:
    Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\\w\\s]).+$/)
  ]),
    'email': new FormControl("", Validators.required),
  });

  constructor(public _usersService: UsersService, private router: Router) { }

  ngOnInit(): void { }

  onFileSelected(event: any) {
    if (event.target.files.length > 0) {
      this.selectedFile = event.target.files[0];
    }
  }


  // signingUp() {
  //   console.log(this.signUpForm.value);
  //   const uploadData = new FormData();
  //   if (this.selectedFile) {
  //     uploadData.append('image', this.selectedFile, this.selectedFile.name);
  //   }
  //   uploadData.append('userName', this.signUpForm.get('userName')!.value);
  //   uploadData.append('email', this.signUpForm.get('email')!.value);
  //   uploadData.append('password', this.signUpForm.get('password')!.value);
  //   this._usersService.singingUp(uploadData).subscribe({
  //     next: (res) => {
  //       console.log(res);
  //       localStorage.setItem("userId", res.id);
  //       this.router.navigate(["?"]);

  //     },
  //     error: (err) => {
  //       console.log(err);

  //     }
  //   })
  //   this.goToAccount();
  // }


  signingUp() {
    const formValue = this.signUpForm.value;
    console.log(this.signUpForm.value);
    const userObject = {
      userName: formValue.userName,
      email: formValue.email,
      password: formValue.password
    };
    const userJsonString = JSON.stringify(userObject);
    const userBlob = new Blob([userJsonString], { type: 'application/json' });
    const uploadData = new FormData();

    if (this.selectedFile) {
      uploadData.append('image', this.selectedFile, this.selectedFile.name);
    }
    uploadData.append('user', userBlob);
  
    this._usersService.singingUp(uploadData).subscribe({
      next: (res) => {
        console.log(res);
        Swal.fire({
  title: "ברוכים הבאים!",
  text: "נרשמת בהצלחה.",
  imageUrl: "assets/logo.png",
  imageWidth: 400,
  imageHeight: 200,
  imageAlt: "Custom image"
});
        this._usersService.signIn( this.signUpForm)
      },
      error: (err) => {
        console.log(err);
        Swal.fire({
        title: "שגיאה",
        text: "המשתמש כבר קיים במערכת",
        icon: "error"
    });
      }
    })
  }


}
