import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  PatchUserRequest,
  RealisedPnlSummaryResponse,
  RegisterUserRequest,
  UserDetail,
  UserListOptions,
  UserListResponse,
} from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly base = `${environment.apiBaseUrl}/users`;

  constructor(private readonly http: HttpClient) {}

  listUsers(options: UserListOptions = {}): Observable<UserListResponse> {
    const page = options.page ?? 0;
    const size = options.size ?? 20;
    let params = new HttpParams().set('page', page).set('size', size);

    for (const filter of options.filters ?? []) {
      params = params.set(`filter[${filter.field}][${filter.operator}]`, filter.value);
    }

    for (const sort of options.sorts ?? []) {
      const token = sort.direction === 'desc' ? `-${sort.field}` : `${sort.field},asc`;
      params = params.append('sort', token);
    }

    return this.http.get<UserListResponse>(this.base, { params });
  }

  getUser(userId: number): Observable<UserDetail> {
    return this.http.get<UserDetail>(`${this.base}/${userId}`);
  }

  getRealisedPnlSummary(userId: number): Observable<RealisedPnlSummaryResponse> {
    return this.http.get<RealisedPnlSummaryResponse>(`${this.base}/${userId}/realised-pnl`);
  }

  register(body: RegisterUserRequest): Observable<UserDetail> {
    return this.http.post<UserDetail>(this.base, body);
  }

  patchUser(userId: number, body: PatchUserRequest): Observable<UserDetail> {
    return this.http.patch<UserDetail>(`${this.base}/${userId}`, body);
  }
}
