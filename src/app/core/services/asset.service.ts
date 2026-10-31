import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { forkJoin, map, Observable, of, switchMap } from 'rxjs';
import { pollWithExponentialBackoff } from '../utils/import-poll.util';
import { environment } from '../../../environments/environment';
import {
  AssetImportListResponse,
  AssetImportResponse,
  AssetImportStatus,
} from '../models/asset-import.model';
import {
  Asset,
  AssetListOptions,
  AssetListResponse,
  CreateAssetRequest,
  HoldingListOptions,
  HoldingListResponse,
  PatchAssetRequest,
} from '../models/asset.model';
import { holdingListHttpParams } from '../utils/holding-list-query.util';

const TERMINAL_ASSET_IMPORT_STATUSES: ReadonlySet<AssetImportStatus> = new Set([
  'COMPLETED',
  'PARTIAL',
  'FAILED',
]);

/** Backend asset list page size cap (see paper-trade.asset-list.max-page-size). */
const ASSET_LIST_MAX_PAGE_SIZE = 100;

export type AssetExportFormat = 'xlsx' | 'csv';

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

  /** Fetches every page of assets (respecting API max page size). */
  listAllAssets(
    options: Omit<AssetListOptions, 'page' | 'size'> = {},
  ): Observable<Asset[]> {
    const size = ASSET_LIST_MAX_PAGE_SIZE;
    return this.listAssets({ ...options, page: 0, size }).pipe(
      switchMap((first) => {
        if (first.totalPages <= 1) {
          return of(first.content);
        }
        const remainingPages = Array.from({ length: first.totalPages - 1 }, (_, i) => i + 1);
        return forkJoin(
          remainingPages.map((page) =>
            this.listAssets({ ...options, page, size }).pipe(map((response) => response.content)),
          ),
        ).pipe(map((chunks) => [...first.content, ...chunks.flat()]));
      }),
    );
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

  listHoldings(userId: number, options: HoldingListOptions = {}): Observable<HoldingListResponse> {
    const params = holdingListHttpParams(options);
    return this.http.get<HoldingListResponse>(`${this.base}/users/${userId}/holdings`, { params });
  }

  /** Whole catalog in the import file layout, so it can be edited and re-uploaded as-is. */
  exportAssets(format: AssetExportFormat): Observable<Blob> {
    const params = new HttpParams().set('format', format);
    return this.http.get(`${this.base}/assets/export`, { params, responseType: 'blob' });
  }

  submitAssetImport(file: File): Observable<AssetImportResponse> {
    const form = new FormData();
    form.append('file', file, file.name);
    return this.http.post<AssetImportResponse>(`${this.base}/assets/import`, form);
  }

  listAssetImports(page = 0, size = 20): Observable<AssetImportListResponse> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<AssetImportListResponse>(`${this.base}/assets/imports`, { params });
  }

  getAssetImport(importId: string): Observable<AssetImportResponse> {
    return this.http.get<AssetImportResponse>(`${this.base}/assets/imports/${importId}`);
  }

  pollAssetImport(importId: string): Observable<AssetImportResponse> {
    return pollWithExponentialBackoff(
      () => this.getAssetImport(importId),
      (response) => TERMINAL_ASSET_IMPORT_STATUSES.has(response.status),
    );
  }
}
