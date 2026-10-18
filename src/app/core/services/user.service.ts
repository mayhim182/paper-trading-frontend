import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  PatchUserRequest,
  RegisterUserRequest,
  UserDetail,
  UserListResponse,
} from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly base = `${environment.apiBaseUrl}/users`;

  constructor(private readonly http: HttpClient) {}

  listUsers(page = 0, size = 20): Observable<UserListResponse> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<UserListResponse>(this.base, { params });
  }

  getUser(userId: number): Observable<UserDetail> {
    return this.http.get<UserDetail>(`${this.base}/${userId}`);
  }

  register(body: RegisterUserRequest): Observable<UserDetail> {
    return this.http.post<UserDetail>(this.base, body);
  }

  patchUser(userId: number, body: PatchUserRequest): Observable<UserDetail> {
    return this.http.patch<UserDetail>(`${this.base}/${userId}`, body);
  }
}
