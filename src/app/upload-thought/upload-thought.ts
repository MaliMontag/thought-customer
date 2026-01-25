import { Location } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from "@angular/forms";
import { ActivatedRoute, Router } from '@angular/router';
import { ThoughtService } from '../services/thought.service';
import { error } from 'console';
import { Users } from '../models/users.model';
import { UsersService } from '../services/users.service';
import { Age } from '../models/age.model';
import { AgeService } from '../services/age.service';
import { Thought } from '../models/thought.model';
import { CategoryService } from '../services/category.service';
import { Category } from '../models/category.model';
import { ThoughtToUpload } from '../models/thoughtToUpload.model';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-upload-thought',
  imports: [ReactiveFormsModule],
  templateUrl: './upload-thought.html',
  styleUrl: './upload-thought.css',
})
export class UploadThought {
  selectedFile: File | null = null;
  ageOptions: Age[] = [];
  categoryOptions: Category[] = [];

  constructor(private router: Router,
    private _thoughtsService: ThoughtService,
    private route: ActivatedRoute,
    private _usersService: UsersService,
    private _ageService: AgeService,
    private cdRef: ChangeDetectorRef,
    private _categoryService: CategoryService,
    private location: Location
  ) { }

  user: Users | null = null;
  // thought!: ThoughtToUpload;

  ngOnInit(): void {
    //
    this.route.params.subscribe((params) => {
      //לרענן את התצוגה
      this.cdRef.detectChanges();
      const userIdString = localStorage.getItem('userId');
      if (userIdString) {
        const userId = +userIdString;
        this._usersService.getUserById(userId).subscribe({
          next: (res) => {
            this.user = res;
            this.cdRef.detectChanges();
            console.log(this.user);
          },
          error: (err) => {
            console.log("'no user is found");

            console.log(err);
          }
        });
      }
      else {
        console.warn('User ID not found in local storage. Redirecting to sign in.');
        this.router.navigate(['/signIn']);
      }
      //??
    });

    this._ageService.getAges().subscribe({
      next: (ages: Age[]) => {
        this.ageOptions = ages;
      },
      error: (err: any) => {
        console.error('Error fetching ages:', err);

      }

    });

    this._categoryService.getCategories().subscribe({
      next: (categories: Category[]) => {
        this.categoryOptions = categories;
      },
      error: (err: any) => {
        console.error('Error fetching categories:', err);
      }
    });
  }

  OnFileSelected(event: any) {
    if (event.target.files.length > 0) {
      this.selectedFile = event.target.files[0];
    }
  }

  public uploadThoughtForm: FormGroup = new FormGroup({
    'title': new FormControl("", Validators.required),
    'desc': new FormControl("", Validators.required),
    'age': new FormControl("", Validators.required),
    'category': new FormControl("", Validators.required)
  });

  uploading() {
    //בדיקת תקינות
    if (this.uploadThoughtForm.invalid || !this.user) {
      console.error('Form is invalid or user data is missing.');
      // אפשר להוסיף כאן לוגיקת טיפול בשגיאות
      return;
    }

    //איסוף המשתנים גיל וקטגוריה מהקומבובוקס
    const selectedAgeId: number = +this.uploadThoughtForm.get('age')!.value;
    const selectedCategoryId: number = +this.uploadThoughtForm.get('category')!.value;
    const selectedAge: Age | undefined = this.ageOptions.find(a => a.id === selectedAgeId);
    const selectedCategory: Category | undefined = this.categoryOptions.find(c => c.id === selectedCategoryId);

    
    const thoughtToUpload: any = {
      id: 0,
      title: this.uploadThoughtForm.get('title')!.value,
      desc: this.uploadThoughtForm.get('desc')!.value,
      date: new Date().toISOString(),
      user: this.user, // המשתמש המחובר
      age: selectedAge!, // הגיל שנבחר
      category: selectedCategory!, // הקטגוריה שנבחרה
      imagePath: '',
      image: '',
      responseList: [],
      likesList: []
    };
    //פתיחת משתנה המתאים להעלאת היגיג+ תמונה
    const uploadData = new FormData();
    //הוספת התמונה
    if (this.selectedFile) {
      uploadData.append('image', this.selectedFile, this.selectedFile.name);
    }

    const thoughtJsonBlob = new Blob([JSON.stringify(thoughtToUpload)], {
        type: 'application/json' 
    });
    //הוספת ההגיג עצמו
    uploadData.append('thought', thoughtJsonBlob);
    //שליחה לשרת
    this._thoughtsService.uploadingThought(uploadData).subscribe({
      next: (res) => {
        console.log(uploadData);
        if(this.user!=null)
        // this.user.points+=5;
      this.cdRef.detectChanges();
         Swal.fire({
          title: " Thanks For Sharing!",
          text: "הועלה בהצלחה.",
          imageUrl: "assets/logo.png",
          imageWidth: 400,
          imageHeight: 200,
          imageAlt: "Custom image"
        });
        console.log(res);
this.location.back();      },
      error: (err) => {
        // console.log(this.thought);
        // console.log(this.thought.user.id);

        console.log(err);
      }
    })
  }
}
