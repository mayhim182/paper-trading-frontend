import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Holding, HoldingListOptions } from '../models/asset.model';
import { holdingListHttpParams } from '../utils/holding-list-query.util';
import { LeaderboardMetric, LeaderboardResponse, PagedListResponse } from '../models/report.model';
import { PurseTransactionResponse } from '../models/purse.model';
import { TradeTransaction } from '../models/trade.model';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private readonly base = `${environment.apiBaseUrl}`;

  constructor(private readonly http: HttpClient) {}

  purseReport(
    userId: number,
    from: string,
    to: string,
    page = 0,
    size = 20,
  ): Observable<PagedListResponse<PurseTransactionResponse>> {
    const params = new HttpParams()
      .set('from', from)
      .set('to', to)
      .set('page', page)
      .set('size', size);
    return this.http.get<PagedListResponse<PurseTransactionResponse>>(
      `${this.base}/users/${userId}/reports/purse`,
      { params },
    );
  }

  transactionReport(
    userId: number,
    from: string,
    to: string,
    page = 0,
    size = 20,
  ): Observable<PagedListResponse<TradeTransaction>> {
    const params = new HttpParams()
      .set('from', from)
      .set('to', to)
      .set('page', page)
      .set('size', size);
    return this.http.get<PagedListResponse<TradeTransaction>>(
      `${this.base}/users/${userId}/reports/transactions`,
      { params },
    );
  }

  realisedPnlReport(
    userId: number,
    from: string,
    to: string,
    page = 0,
    size = 20,
  ): Observable<PagedListResponse<TradeTransaction>> {
    const params = new HttpParams()
      .set('from', from)
      .set('to', to)
      .set('page', page)
      .set('size', size);
    return this.http.get<PagedListResponse<TradeTransaction>>(
      `${this.base}/users/${userId}/reports/realised-pnl`,
      { params },
    );
  }

  holdingsReport(
    userId: number,
    options: HoldingListOptions = {},
  ): Observable<PagedListResponse<Holding>> {
    const params = holdingListHttpParams(options);
    return this.http.get<PagedListResponse<Holding>>(
      `${this.base}/users/${userId}/reports/holdings`,
      { params },
    );
  }

  leaderboard(
    metric: LeaderboardMetric,
    from: string,
    to: string,
    page = 0,
    size = 20,
  ): Observable<LeaderboardResponse> {
    const params = new HttpParams()
      .set('metric', metric)
      .set('from', from)
      .set('to', to)
      .set('page', page)
      .set('size', size);
    return this.http.get<LeaderboardResponse>(`${this.base}/reports/leaderboard`, { params });
  }
}
