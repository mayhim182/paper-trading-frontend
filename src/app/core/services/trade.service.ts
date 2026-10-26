import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  SubmitTradeRequest,
  TradeImportListResponse,
  TradeImportResponse,
  TradeImportStatus,
  TradeListOptions,
  TradeListResponse,
  TradeTransaction,
} from '../models/trade.model';
import { pollWithExponentialBackoff } from '../utils/import-poll.util';
import { normalizeTradeImportResponse } from '../utils/trade-import-normalize.util';

const TERMINAL_TRADE_IMPORT_STATUSES: ReadonlySet<TradeImportStatus> = new Set([
  'COMPLETED',
  'PARTIAL',
  'FAILED',
]);

@Injectable({ providedIn: 'root' })
export class TradeService {
  private readonly base = `${environment.apiBaseUrl}/users`;

  constructor(private readonly http: HttpClient) {}

  listAll(options: TradeListOptions = {}): Observable<TradeListResponse> {
    return this.http.get<TradeListResponse>(`${this.base}/trades`, {
      params: this.tradeListParams(options),
    });
  }

  listForUser(userId: number, options: TradeListOptions = {}): Observable<TradeListResponse> {
    return this.http.get<TradeListResponse>(`${this.base}/${userId}/trades`, {
      params: this.tradeListParams(options),
    });
  }

  private tradeListParams(options: TradeListOptions): HttpParams {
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

    return params;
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
    const id = importId.trim();
    return this.http
      .get<TradeImportResponse>(`${this.base}/trades/imports/${id}`)
      .pipe(map((response) => normalizeTradeImportResponse(response)!));
  }

  pollTradeImport(importId: string): Observable<TradeImportResponse> {
    const id = importId.trim();
    return pollWithExponentialBackoff(
      () => this.getTradeImport(id),
      (response) => TERMINAL_TRADE_IMPORT_STATUSES.has(response.status),
    );
  }
}
