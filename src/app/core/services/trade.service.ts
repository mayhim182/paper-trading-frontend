import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, switchMap, takeWhile, timer } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  SubmitTradeRequest,
  TradeImportListResponse,
  TradeImportResponse,
  TradeImportStatus,
  TradeListResponse,
  TradeTransaction,
} from '../models/trade.model';

const TERMINAL_TRADE_IMPORT_STATUSES: ReadonlySet<TradeImportStatus> = new Set([
  'COMPLETED',
  'PARTIAL',
  'FAILED',
]);

@Injectable({ providedIn: 'root' })
export class TradeService {
  private readonly base = `${environment.apiBaseUrl}/users`;

  constructor(private readonly http: HttpClient) {}

  listAll(page = 0, size = 20): Observable<TradeListResponse> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<TradeListResponse>(`${this.base}/trades`, { params });
  }

  listForUser(userId: number, page = 0, size = 20): Observable<TradeListResponse> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<TradeListResponse>(`${this.base}/${userId}/trades`, { params });
  }

  submitTrade(userId: number, body: SubmitTradeRequest): Observable<TradeTransaction> {
    return this.http.post<TradeTransaction>(`${this.base}/${userId}/trades`, body);
  }

  submitTradeImport(file: File): Observable<TradeImportResponse> {
    const form = new FormData();
    form.append('file', file, file.name);
    return this.http.post<TradeImportResponse>(`${this.base}/trades/import`, form);
  }

  listTradeImports(page = 0, size = 20): Observable<TradeImportListResponse> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<TradeImportListResponse>(`${this.base}/trades/imports`, { params });
  }

  getTradeImport(importId: string): Observable<TradeImportResponse> {
    return this.http.get<TradeImportResponse>(`${this.base}/trades/imports/${importId}`);
  }

  pollTradeImport(importId: string, intervalMs = 2000): Observable<TradeImportResponse> {
    return timer(0, intervalMs).pipe(
      switchMap(() => this.getTradeImport(importId)),
      takeWhile((response) => !TERMINAL_TRADE_IMPORT_STATUSES.has(response.status), true),
    );
  }
}
