import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:5055/api/users';

  public getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.API_URL);
  }

  public updateUserRole(userId: number, role: string): Observable<string> {
    return this.http.put(`${this.API_URL}/${userId}/role`, { role, Role: role }, { responseType: 'text' });
  }

  public deleteUser(userId: number): Observable<string> {
    return this.http.delete(`${this.API_URL}/${userId}`, { responseType: 'text' });
  }
}
