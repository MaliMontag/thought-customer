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
import { ActivatedRoute } from '@angular/router';
import { AiChat } from '../ai-chat/ai-chat';
@Component({
  selector: 'app-home-page',
  imports: [RouterModule, CommonModule, AiChat],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage implements OnInit {

  listOfThoughts: Thought[] = [];
  displayedThoughts: Thought[] = [];
  categories: Category[] = [];
  ageOptions: Age[] = [];
  profileImageUrl: string = "assets/images/profile-image.png";
  chatImageUrl: string = "assets/images/chat-image.png";

  id: number = 1
  // id: number = Number(localStorage.getItem("userId"));


  constructor(private route: ActivatedRoute, private service: ThoughtService, private sanitizer: DomSanitizer, private router: Router, private _ageService: AgeService, private _categoryService: CategoryService, private cdRef: ChangeDetectorRef, private _usersService: UsersService, private _likesService: LikesService) { }

  ngOnInit(): void {

    this.service.getThoughts().subscribe({
      next: (data) => {
        console.log("thoughts came from server");
        //לרענן את התצוגה
        this.displayedThoughts = data;
        this.listOfThoughts = data;
        this.sortThoughtsByDateDescending();
        this.cdRef.detectChanges();
        console.log(data);
        // console.log(this.displayedThoughts);
        // console.log(this.displayedThoughts[0].userDTO.image);
        // console.log(this.displayedThoughts[0].userDTO);
        if (this.displayedThoughts.length > 0 && this.displayedThoughts[0].userDTO) {
        } else {
          console.log("המערך ריק או חסר userDTO בהגיג הראשון.");
        }
      },
      error: (err) => {
        console.error('Error fetching thoughts', err);
      }
    });

    //פילטור על פי קטגוריה מהנתיב
    this.route.queryParamMap.subscribe(params => {
      const filterStatus = params.get('categoryName');
      localStorage.setItem('filterStatus', filterStatus || '');
      if (filterStatus) {
        console.log(filterStatus);

        // עשה משהו רק אם הנתון קיים
        this.filterByCategory(filterStatus);
      } else {
        // התנהגות ברירת מחדל
        this.showAll();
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
    console.log("im filtering by category");

    this.displayedThoughts = this.listOfThoughts.filter(
      t => t.categoryDTO.categoryName === categoryName
    );
    this.sortThoughtsByDateDescending();
  }


  sortThoughtsByDateDescending(): void {
    console.log("Starting date sort: Newest first.");
    this.displayedThoughts.sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return dateB.getTime() - dateA.getTime();
    });

    this.cdRef.detectChanges();
    console.log("Date sort completed.");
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
    this.router.navigate(['/']);
    this.displayedThoughts = this.listOfThoughts;
  }

  //פונקצית מעבר להגיג ספציפי
  // showDetails(thought: Thought) {
  //   this.router.navigate(['/thoughtDetails', thought.id])
  // }

// פונקציה שמחזירה את שם הדרגה לפי הניקוד
getRankName(points: number): string {
    if (points >= 100) return 'פילוסוף דגול 🏛️';
    if (points >= 50) return 'הוגה דעות 🧠';
    if (points >= 20) return 'חובב חוכמה ✨';
    return 'מתחיל סקרן 🌱';
}

// אופציונלי: פונקציה שמחזירה קלאס ל-CSS כדי לצבוע דרגות שונות
getRankClass(points: number): string {
    if (points >= 100) return 'rank-master';
    if (points >= 50) return 'rank-advanced';
    return 'rank-basic';
}


  addLike(thoughtId: number) {
    const userId = Number(localStorage.getItem("userId"));

    const dataToSend = {
      thoughtId: thoughtId,
      userId: userId
    }
    this._likesService.addLike(dataToSend).subscribe({
      next: (res) => {
        console.log("Like added successfully", res);
        this.cdRef.detectChanges();
        // אפשר לעדכן את הממשק כאן אם צריך
      },
      error: (err) => {
        console.log("Error adding like", err);
      }
    });
  }


  isChatOpen: boolean = false;

  toggleChat() {
    this.isChatOpen = !this.isChatOpen;
  }



}