import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import{ RouterModule } from '@angular/router';
@Component({
  selector: 'app-footer',
  imports: [RouterModule,CommonModule],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
currentYear: number = new Date().getFullYear();

  constructor() { }

  ngOnInit(): void {
  }
}
