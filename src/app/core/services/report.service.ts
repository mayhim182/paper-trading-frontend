import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Holding } from '../models/asset.model';
import { LeaderboardResponse } from '../models/report.model';
import { PurseTransactionResponse } from '../models/purse.model';
import { TradeTransaction } from '../models/trade.model';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private readonly base = `${environment.apiBaseUrl}`;

  constructor(private readonly http: HttpClient) {}

  purseReport(userId: number, from: string, to: string): Observable<PurseTransactionResponse[]> {
    const params = new HttpParams().set('from', from).set('to', to);
    return this.http.get<PurseTransactionResponse[]>(`${this.base}/users/${userId}/reports/purse`, {
      params,
    });
  }

  transactionReport(userId: number, from: string, to: string): Observable<TradeTransaction[]> {
    const params = new HttpParams().set('from', from).set('to', to);
    return this.http.get<TradeTransaction[]>(
      `${this.base}/users/${userId}/reports/transactions`,
      { params },
    );
  }

  holdingsReport(userId: number): Observable<Holding[]> {
    return this.http.get<Holding[]>(`${this.base}/users/${userId}/reports/holdings`);
  }

  leaderboard(page = 0, size = 20): Observable<LeaderboardResponse> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<LeaderboardResponse>(`${this.base}/reports/leaderboard`, { params });
  }
}
