import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Asset,
  AssetListOptions,
  AssetListResponse,
  CreateAssetRequest,
  Holding,
  PatchAssetRequest,
} from '../models/asset.model';

@Injectable({ providedIn: 'root' })
export class AssetService {
  private readonly base = `${environment.apiBaseUrl}`;

  constructor(private readonly http: HttpClient) {}

  listAssets(options: AssetListOptions = {}): Observable<AssetListResponse> {
    const page = options.page ?? 0;
    const size = options.size ?? 20;
    let params = new HttpParams().set('page', page).set('size', size);

    for (const filter of options.filters ?? []) {
      params = params.set(`filter[${filter.field}][${filter.operator}]`, filter.value);
    }

    for (const sort of options.sorts ?? []) {
      const token =
        sort.direction === 'desc' ? `-${sort.field}` : `${sort.field},asc`;
      params = params.append('sort', token);
    }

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
