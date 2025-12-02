import { ChangeDetectorRef, Component } from '@angular/core';
import { CategoryService } from '../services/category.service';
import { Router, RouterLink } from "@angular/router";
import { UsersService } from '../services/users.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
    private menuTimer: any;

  isSidebarOpen: boolean = true; // נניח שמתחיל פתוח
  showAccountMenu: boolean = false;
  isLoggedIn: boolean = false; // המשתנה שקובע מה להציג

   checkLoginStatus() {
    // !! הופך את הערך לבוליאני (אם יש ערך זה אמת, אם null זה שקר)
    this.isLoggedIn = !!localStorage.getItem('userId');
  }

  categories: any[] = [];
  constructor(private _usersService: UsersService, private router: Router, private _categoryService: CategoryService, private cdRef: ChangeDetectorRef) { }
  ngOnInit(): void {
        this.checkLoginStatus();

    this._categoryService.getCategories().subscribe({
      next: (data) => {
        console.log("categories came from server");
        console.log(data[0].categoryName);
        this.categories = data;
        //לרענן את התצוגה
        this.cdRef.detectChanges();
      },
      error: (err) => {
        console.error('Error fetching thoughts', err);
      }
    });
  }


  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;

  }

   toggleAccountMenu() {
    this.showAccountMenu = !this.showAccountMenu;
  }

  signingIn() {
    this.router.navigate(['/sign-in']);
    this.showAccountMenu = false;
  }

  signingUp() {
    this.router.navigate(['/sign-up']);
    this.showAccountMenu = false;
  }


  signingOut(): void {
    this._usersService.signingOut().subscribe({
      next: (res) => {
        console.log("Signed out successfully", res);
        localStorage.removeItem("userId");
         this.checkLoginStatus(); 
    this.showAccountMenu = false; 
      },
      error: (err) => {
        console.log("Error signing out", err);
      }
    });
  }
  myAccount() {
    this.router.navigate(['/my-account']);
    this.showAccountMenu = false;
  }

  uploadThought() {
    this.router.navigate(['/upload-thought']);
    this.showAccountMenu = false;
  }

  filter(categoryName: string) {
    this.router.navigate(['/'], { queryParams: { categoryName: categoryName } });
    this.showAccountMenu = false; 
    
  }

  showAll(){
    this.router.navigate(['/']);
        this.showAccountMenu = false; 

  }

    openAccountMenu() {
    // אם הייתה פקודה לסגור - נבטל אותה כי המשתמש חזר/נכנס
    if (this.menuTimer) {
      clearTimeout(this.menuTimer);
    }
    this.showAccountMenu = true;
  }

   // פונקציה לסגירה (עם השהייה)
  closeAccountMenu() {
    // נחכה 200 מילי-שניות לפני שנסגור
    this.menuTimer = setTimeout(() => {
      this.showAccountMenu = false;
    }, 200); // 200ms זה זמן מצוין - לא מהר מדי ולא לאט מדי
  }

    // עדכון גם לפונקציית סגירת הסרגל הראשי כדי שלא ייסגר בטעות בזמן שאת בתפריט
   closeSidebar() {
    // נסגור רק אם אנחנו לא בתוך תהליך של תפריט פתוח
    if (this.isSidebarOpen && !this.showAccountMenu) {
       this.isSidebarOpen = false;
    }
  }
}
