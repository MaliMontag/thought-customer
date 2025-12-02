import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { UsersService } from '../services/users.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Thought } from '../models/thought.model';
import { ActivatedRoute, Router, RouterLink, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Users } from '../models/users.model';
import { ThoughtService } from '../services/thought.service';
import { log } from 'node:console';

@Component({
  selector: 'app-my-account',
  imports: [RouterModule, CommonModule],
  templateUrl: './my-account.html',
  styleUrl: './my-account.css',
})
export class MyAccount implements OnInit {
  user: Users | null = null;
  myThoughts: Thought[] = [];
  userId: number | null = null;
  constructor(
    private _usersService: UsersService,
    private sanitizer: DomSanitizer,
    private router: Router,
    private cdRef: ChangeDetectorRef, private thoughtService: ThoughtService) {

  }


  ngOnInit(): void {
    const userIdString = localStorage.getItem('userId');
    console.log(userIdString);
    //אם יש משתמש מחובר בלוקאל סטורייג
    if (userIdString) {
      this.userId = +userIdString;
      console.log("hey");
      
      //תביא את הפרטים שלו
      this._usersService.getUserById(this.userId).subscribe(
        {
          next: (res) => {
            this.user = res;
            console.log(this.userId);
            
            console.log("fffff");
            
            //לרענן את התצוגה
            // this.cdRef.detectChanges();
            console.log("sss");
            console.log(this.user?.userName);
            console.log(this.user?.thoughtsList);
            console.log(this.user?.thoughtsList[0].image);

            //          this.cdr.detectChanges();
          },
          error: (err) => {
            console.log(err);
          }
        });
      //תביא את ההגיגים שלו
      this.thoughtService.getThoughtByUserId(this.userId).subscribe(
        {
          next: (res) => {
            debugger;
            this.myThoughts = res;
            this.cdRef.detectChanges();
            console.log(this.myThoughts);
          },
          error: (err) => {
            console.log(err);
          }
        });


    }
    else {
      console.warn('User ID not found in local storage. Redirecting to sign in.');
      this.router.navigate(['/signIn']);
    }
  }




  showDetails(thought: Thought) {
    this.router.navigate(['/thoughtDetails', thought.id])
  }

  //פונקצית המרת התמונה
  getImageUrl(base64Image: string): SafeUrl {
    const cleanedBase64 = base64Image.replace(/\s/g, '');
    if (!cleanedBase64) {
      return this.sanitizer.bypassSecurityTrustUrl('');
    }
    const fullUrl = 'data:image/jpeg;base64,' + base64Image;
    // חובה לעקוף את מנגנון האבטחה של Angular (DomSanitizer) עבור Data URIs
    return this.sanitizer.bypassSecurityTrustUrl(fullUrl);
  }
}
