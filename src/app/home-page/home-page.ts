import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ThoughtService } from '../services/thought.service';
import { Thought } from '../models/thought.model';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Router, RouterLink, RouterModule } from "@angular/router";
import { CommonModule } from '@angular/common';
import { AgeService } from '../services/age.service';
import { Age } from '../models/age.model';
import { CategoryService } from '../services/category.service';
import { Category } from '../models/category.model';
import { UsersService } from '../services/users.service';
import { LikesService } from '../services/likes.service';
import { Likes } from '../models/likes.model';

@Component({
  selector: 'app-home-page',
  imports: [RouterModule, CommonModule],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage implements OnInit {

  listOfThoughts: Thought[] = [];
  displayedThoughts: Thought[] = [];
  categories: Category[] = [];
  ageOptions: Age[] = [];
  profileImageUrl: string = "assets/images/profile-image.png";
  id: number =1
  // id: number = Number(localStorage.getItem("userId"));


  constructor(private service: ThoughtService, private sanitizer: DomSanitizer, private router: Router, private _ageService: AgeService, private _categoryService: CategoryService, private cdRef: ChangeDetectorRef, private _usersService: UsersService, private _likesService:LikesService) { }

  ngOnInit(): void {
    this.service.getThoughts().subscribe({
      next: (data) => {
        console.log("thoughts came from server");
        //לרענן את התצוגה
        this.displayedThoughts = data;
        this.listOfThoughts = data;
                this.cdRef.detectChanges();
        // debugger;
        console.log(data);
        
        console.log("cccc");
        // console.log(this.displayedThoughts);
        // console.log(this.displayedThoughts[0].userDTO.image);
        // console.log(this.displayedThoughts[0].userDTO);
        if (this.displayedThoughts.length > 0 && this.displayedThoughts[0].userDTO) {
          console.log(this.displayedThoughts[0].userDTO.image);
          console.log(this.displayedThoughts[0].userDTO);
      } else {
          console.log("המערך ריק או חסר userDTO בהגיג הראשון.");
      }
      },
      error: (err) => {
        console.error('Error fetching thoughts', err);
      }
    });
    this._categoryService.getCategories().subscribe({
      next: (data) => {
        console.log("categories came from server");
        console.log(data[0].categoryName);
        this.categories = data;
        //לרענן את התצוגה
        //this.cdRef.detectChanges();
      },
      error: (err) => {
        console.error('Error fetching thoughts', err);
      }
    });
    this._ageService.getAges().subscribe({
      next: (ages: Age[]) => {
        this.ageOptions = ages;
        console.log(ages);
        
      },
      error: (err: any) => {
        console.error('Error fetching ages:', err);

      }

    });


  }

  //פונקצית המרת התמונה
  getImageUrl(base64Image: string): SafeUrl {
    const fullUrl = 'data:image/jpeg;base64,' + base64Image;
    // חובה לעקוף את מנגנון האבטחה של Angular (DomSanitizer) עבור Data URIs
    return this.sanitizer.bypassSecurityTrustUrl(fullUrl);
  }

  filterByCategory(categoryName: string) {
    this.displayedThoughts = this.listOfThoughts.filter(
      t => t.categoryDTO.categoryName === categoryName
    );
  }



  filterByAge(event: Event) {
    const selectedAge = Number((event.target as HTMLSelectElement).value);
    if (!selectedAge) {
      this.displayedThoughts = this.listOfThoughts;
      return;
    }
    this.displayedThoughts = this.listOfThoughts.filter(t => t.age.id === selectedAge);
  }



  showAll() {
    this.displayedThoughts = this.listOfThoughts;
  }

  //פונקצית מעבר להגיג ספציפי
  showDetails(thought: Thought) {
    this.router.navigate(['/thoughtDetails', thought.id])
  }


  signingIn() {
    this.router.navigate(['/sign-in']);
  }

  signingUp() {
    this.router.navigate(['/sign-up']);
  }


  signingOut(): void {
        debugger;
    this._usersService.signingOut().subscribe({
      next: (res) => {
        console.log("Signed out successfully", res);
        localStorage.removeItem("userId");
      },
      error: (err) => {
        console.log("Error signing out", err);
      }
    });
  }
  myAccount() {
    this.router.navigate(['/my-account']);
  }

  uploadThought() {
    this.router.navigate(['/upload-thought']);
  }

  addLike(thoughtId: number) {
    const userId = Number(localStorage.getItem("userId"));
    
    const dataToSend={
      thoughtId: thoughtId,
      userId: userId
    }
    this._likesService.addLike(dataToSend).subscribe({
      next: (res) => {
        console.log("Like added successfully", res);
        // אפשר לעדכן את הממשק כאן אם צריך
      },
      error: (err) => {
        console.log("Error adding like", err);
      }
    }); 
  }
  // checkLike(){

  // }
}