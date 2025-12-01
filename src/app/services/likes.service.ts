import { Injectable } from '@angular/core';
import { Category } from '../models/category.model';
import { Observable } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class LikesService {


  constructor(private http: HttpClient) { }
   private baseUrl = 'http://localhost:8080/api/likes';
  
     addLike(data: { thoughtId: number, userId: number }): Observable<any> {
      return this.http.post(`${this.baseUrl}/addLikes`,data);
    }
}