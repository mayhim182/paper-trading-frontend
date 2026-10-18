import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  SubmitTradeRequest,
  TradeImportResponse,
  TradeListResponse,
  TradeTransaction,
} from '../models/trade.model';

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

  importCsv(file: File): Observable<TradeImportResponse> {
    const form = new FormData();
    form.append('file', file, file.name);
    return this.http.post<TradeImportResponse>(`${this.base}/trades/import`, form);
  }

  getImport(importId: string): Observable<TradeImportResponse> {
    return this.http.get<TradeImportResponse>(`${this.base}/trades/imports/${importId}`);
  }
}
