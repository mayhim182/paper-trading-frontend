import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Asset, AssetSyncRequest, Holding } from '../models/asset.model';

@Injectable({ providedIn: 'root' })
export class AssetService {
  private readonly base = `${environment.apiBaseUrl}`;

  constructor(private readonly http: HttpClient) {}

  listAssets(): Observable<Asset[]> {
    return this.http.get<Asset[]>(`${this.base}/assets`);
  }

  syncAssets(body: AssetSyncRequest): Observable<Asset[]> {
    return this.http.post<Asset[]>(`${this.base}/assets/sync`, body);
  }

  getHoldings(userId: number): Observable<Holding[]> {
    return this.http.get<Holding[]>(`${this.base}/users/${userId}/holdings`);
  }
}
