import { ChangeDetectorRef, Component, EventEmitter, Output, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { Responses } from '../models/responses.model';
import { FormGroup, FormsModule } from '@angular/forms';
import { ResponseService } from '../services/response.service';
import { Users } from '../models/users.model';
import { Thought } from '../models/thought.model';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-response',
  imports: [FormsModule],
  templateUrl: './add-response.html',
  styleUrl: './add-response.css',
})
export class AddResponse {
  @Output() responseSaved = new EventEmitter<void>();
  @ViewChild('responseInput') responseInputRef!: ElementRef; // הפניה ל-textarea
  response!: Responses;
  content: string = '';
  constructor(private router: Router, private responseService: ResponseService, private cdRef: ChangeDetectorRef) { }
  ngOnInit(): void {
    this.response = new Responses();
    this.response.thought = new Thought();
    this.response.user = new Users();
  }

  ngAfterViewInit(): void {
    // [תיקון] עוטפים ב-setTimeout(0) כדי להבטיח שהאלמנט מוכן לקבל פוקוס
    if (this.responseInputRef) {
      setTimeout(() => {
        this.responseInputRef.nativeElement.focus();
      }, 100);
    }
  }
  //אם לוחצים אנטר התגובה נשלחת
  handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      // אם נלחץ Enter לבד (ללא Shift), שלח את התגובה
      event.preventDefault(); // מנע מעבר שורה רגיל
      this.sendResponse();
    }
    // אם נלחץ Shift+Enter, הדפדפן יטפל במעבר שורה כרגיל
  }

  sendResponse(): void {
    if (!this.content.trim()) return; // מניעת שליחה ריקה
    this.response.content = this.content;
    this.response.date = new Date();
    // this.response.thought.id=Number(localStorage.getItem("thoughtId"));
    this.response.thought.id = Number(window.location.pathname.split('/').pop());
    this.response.user.id = Number(localStorage.getItem("userId"));
    this.responseService.uploadResponse(this.response).subscribe({
      next: (res) => {
        console.log('Response uploaded successfully:', res);

        Swal.fire({
          title: "Thanks For Sharing!",
          text: "Response uploaded successfully.",
          imageUrl: "assets/logo.png",
          imageWidth: 400,
          imageHeight: 200,
          imageAlt: "Custom image"
        });
        console.log(this.response.thought.id);
        this.content = '';
        this.responseSaved.emit();

        this.cdRef.detectChanges();

      },
      error: (err) => {
        console.error('Error uploading response:', err);
 Swal.fire({
                title: 'ERROR',
                text: 'יש להבתחר לחשבון בכדי להעלות תגובה ', // הטקסט מה-Java: "המייל אינו רשום..."
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'להרשמה',
                cancelButtonText: 'נסה שוב'
              })
              .then((result) => {
                if (result.isConfirmed) this.router.navigate(['/sign-in']);
              }
            );      }
    })
  }

}
