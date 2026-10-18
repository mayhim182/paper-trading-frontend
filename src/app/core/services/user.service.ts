import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UserListItem } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  constructor(private readonly http: HttpClient) {}

  listUsers(): Observable<UserListItem[]> {
    return this.http.get<UserListItem[]>(`${environment.apiBaseUrl}/users`);
  }
}
