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
    private _categoryService: CategoryService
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

    // console.log(this.uploadThoughtForm.value);
    //     const uploadData = new FormData();

    // if (this.selectedFile) {
    //   uploadData.append('image', this.selectedFile, this.selectedFile.name);
    // }

    // const selectedAgeId: number = +this.uploadThoughtForm.get('age')!.value;
    // const selectedAge: Age | undefined = this.ageOptions.find(a => a.id === selectedAgeId);
    // uploadData.append('title', this.uploadThoughtForm.get('title')!.value);
    // uploadData.append('desc', this.uploadThoughtForm.get('desc')!.value);
    // uploadData.append('age', this.uploadThoughtForm.get('age')!.value);
    // uploadData.append('date', new Date().toISOString());
    //!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
    //לסדר דחוף את אופן העלאת הנתונים פה!!!!!!!!!!!!
    // this.thought = {
    //     id: 0, // מזהה יוגדר ב-Backend
    //     title: this.uploadThoughtForm.get('title')!.value,
    //     desc: this.uploadThoughtForm.get('desc')!.value,
    //     date: new Date(),
    //     user: this.user, // המשתמש המחובר
    //     age: selectedAge!, // הגיל שנבחר (נניח שהוא נמצא)
    //     // category: { id: 1, name: 'כללי' } as Category, // נניח שיש ברירת מחדל
    //     imagePath: '', // יוגדר ב-Backend
    //     image: '', // יוגדר ב-Backend
    //     responseList: [],
    //     likesList: []
    // };
    //בנית ההגיג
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

        console.log(res);
      },
      error: (err) => {
        // console.log(this.thought);
        // console.log(this.thought.user.id);

        console.log(err);
      }
    })
  }
  // ... (קוד קודם בתוך uploading())

  // uploading() {
  //   const selectedAge = this.ageOptions.find(a => a.id === +this.uploadThoughtForm.get('age')!.value);
  //   const selectedCategory = this.categoryOptions.find(c => c.id === +this.uploadThoughtForm.get('category')!.value);
  // ... (בדיקות תקינות)
  // if (this.uploadThoughtForm.invalid || !this.user) {
  //   console.error('Form is invalid or user data is missing.');
  //   return;
  // }
  // console.log(this.uploadThoughtForm);


  // 1. יצירת אובייקט ההגיג (Thought) ללא התמונה
  // const thoughtObject: any = {
  //   id: 0,
  //   title: this.uploadThoughtForm.get('title')!.value,
  //   desc: this.uploadThoughtForm.get('desc')!.value,
  //   date: new Date(), // שמירה על פורמט ISO לטיפול קל ב-Java
  //   userDTO: this.user, // שימוש ב-userDTO שנטען
  //   age: selectedAge!,
  //   categoryDTO: selectedCategory!
  // יש לוודא שהשמות תואמים למודל ה-Thought ב-Java (למשל, age, userDTO)
  // שדות נוספים (imagePath, responseList, likesList) לא נחוצים בשליחה הראשונית
  // };

  // const finalThoughtObject = {
  //   ...thoughtObject,
  //   user:thoughtObject.userDTO,
  //   category:thoughtObject.categoryDTO
  // };

  // delete finalThoughtObject.userDTO;
  // delete finalThoughtObject.categoryDTO; // הסרת השדה הישן

  // const uploadData = new FormData();

  // // 2. הוספת הקובץ (מפתח 'image' - תואם ל-@RequestPart("image"))
  // if (this.selectedFile) {
  //   uploadData.append('image', this.selectedFile, this.selectedFile.name);
  // }

  // const thoughtJsonBlob = new Blob([JSON.stringify(thoughtObject)], {
  //     type: 'application/json' // 👈 חובה לציין את הטיפוס!
  // });
  // uploadData.append('thought', thoughtJsonBlob);
  // 3. הוספת אובייקט ההגיג כמחרוזת JSON (מפתח 'thought' - תואם ל-@RequestPart("thought"))
  // uploadData.append('thought', JSON.stringify(thoughtObject));

  // הנתונים הנוספים שהוספת בטופס (title, desc, age, userId) מיותרים כעת
  // כי הם כבר בתוך thoughtObject.

  // this._thoughtsService.uploadingThought(uploadData).subscribe({
  //   next: (res) => {
  //     console.log("Upload successful:", res);
  //     this.router.navigate(['/my-account']); // ניתוב לאחר הצלחה
  //   },
  //   error: (err) => {
  //     console.error("Upload error:", err);
  //   }
  // });


  // }
}
