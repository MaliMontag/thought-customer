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
    this.showAccountMenu = false; // סוגר את התפריט אם משנים את גודל הסרגל

  }

   toggleAccountMenu() {
    this.showAccountMenu = !this.showAccountMenu;
  }

  signingIn() {
    this.router.navigate(['/sign-in']);
  }

  signingUp() {
    this.router.navigate(['/sign-up']);
  }


  signingOut(): void {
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

  filter(categoryName: string) {
    this.router.navigate(['/'], { queryParams: { categoryName: categoryName } });
  }

  showAll(){
    this.router.navigate(['/']);
  }
}
