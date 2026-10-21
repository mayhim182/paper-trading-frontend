import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Asset,
  AssetListResponse,
  CreateAssetRequest,
  Holding,
  PatchAssetRequest,
} from '../models/asset.model';

@Injectable({ providedIn: 'root' })
export class AssetService {
  private readonly base = `${environment.apiBaseUrl}`;

  constructor(private readonly http: HttpClient) {}

  listAssets(page = 0, size = 20): Observable<AssetListResponse> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<AssetListResponse>(`${this.base}/assets`, { params });
  }

  getAsset(assetId: number): Observable<Asset> {
    return this.http.get<Asset>(`${this.base}/assets/${assetId}`);
  }

  createAsset(body: CreateAssetRequest): Observable<Asset> {
    return this.http.post<Asset>(`${this.base}/assets`, body);
  }

  patchAsset(assetId: number, body: PatchAssetRequest): Observable<Asset> {
    return this.http.patch<Asset>(`${this.base}/assets/${assetId}`, body);
  }

  getHoldings(userId: number): Observable<Holding[]> {
    return this.http.get<Holding[]>(`${this.base}/users/${userId}/holdings`);
  }
}
