import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { Observable } from 'rxjs';
import SignIn from '../models/signIn.model';
import SignUp from '../models/signUp.model';
import { Users } from '../models/users.model';
import { Router } from '@angular/router';
import { FormGroup } from '@angular/forms';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  constructor(private http: HttpClient, private _router: Router) { }

  private baseUrl = 'http://localhost:8080/api/users';
  getUsers(): Observable<any> {
    return this.http.get(`${this.baseUrl}/getAllUsers`, { withCredentials: true });
  }

  //הוספתי פונקציה כדי לשלוח נתוני SIGNIN
  signingIn(signIn: SignIn): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/signIn`, signIn, { withCredentials: true });
  }

  singingUp(signUp: FormData): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/signUp`, signUp, { withCredentials: true });
  }

  // getThoughtsByUserId(userId: Number): Observable<any>{
  //   return this.http.get<any>(`GET http://localhost:8080/api/thoughts/getThoughtsByUserId/${userId}`);
  // }

  getUserById(userId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/getUser/${userId}`);
  }

  signingOut(): Observable<any> {
    return this.http.post(`${this.baseUrl}/signOut`, {}, { responseType: 'text' as 'json' });
  }



  signOut(): void {
    this.signingOut().subscribe({
      next: (res) => {
        console.log("Signed out successfully", res);
        localStorage.removeItem("userId");
        Swal.fire({
          title: "Bye!",
          text: "Signed out successfully.",
          imageUrl: "assets/logo.png",
          imageWidth: 400,
          imageHeight: 200,
          imageAlt: "Custom image"
        });
      },
      error: (err) => {
        console.log("Error signing out", err);
      }
    });
  }



  signIn(signInForm: FormGroup) {
    this.signingIn(signInForm.value).subscribe({
      next: (res) => {
        console.log(res);
        Swal.fire({
          title: "ברוך הבא!",
          text: `שמחים לראות אותך שוב, ${res.firstName}!`, // res הוא אובייקט ה-Users שחזר
          icon: "success",
          timer: 2000,
          showConfirmButton: false
        });
        localStorage.setItem("userId", res.id);
        this._router.navigate(["/my-account"]);
      },
      error: (err) => {
        console.log("אני פהההה");
        if (err.status === 404) {
          // המקרה שהמייל לא נמצא ב-DB
          Swal.fire({
            title: 'המייל לא מוכר',
            text: err.error, // הטקסט מה-Java: "המייל אינו רשום..."
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'להרשמה',
            cancelButtonText: 'נסה שוב'
          }).then((result) => {
            if (result.isConfirmed) this._router.navigate(['/signUp']);
          });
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



    }
    );


  }

}
