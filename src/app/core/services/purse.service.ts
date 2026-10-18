import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { forkJoin, Observable, switchMap, takeWhile, timer } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  PurseImportListResponse,
  PurseImportResponse,
  PurseImportStatus,
  PurseSummaryResponse,
  PurseTransactionResponse,
} from '../models/purse.model';

const TERMINAL_IMPORT_STATUSES: ReadonlySet<PurseImportStatus> = new Set([
  'COMPLETED',
  'PARTIAL',
  'FAILED',
]);

@Injectable({ providedIn: 'root' })
export class PurseService {
  private readonly base = `${environment.apiBaseUrl}/users`;

  constructor(private readonly http: HttpClient) {}

  submitImport(file: File): Observable<PurseImportResponse> {
    const form = new FormData();
    form.append('file', file, file.name);
    return this.http.post<PurseImportResponse>(`${this.base}/purse/import`, form);
  }

  listImports(page = 0, size = 20): Observable<PurseImportListResponse> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PurseImportListResponse>(`${this.base}/purse/imports`, { params });
  }

  getImport(importId: string): Observable<PurseImportResponse> {
    return this.http.get<PurseImportResponse>(`${this.base}/purse/imports/${importId}`);
  }

  /** Poll until import reaches a terminal status (includes the final response). */
  pollImport(importId: string, intervalMs = 2000): Observable<PurseImportResponse> {
    return timer(0, intervalMs).pipe(
      switchMap(() => this.getImport(importId)),
      takeWhile((response) => !TERMINAL_IMPORT_STATUSES.has(response.status), true),
    );
  }

  getSummary(userId: number): Observable<PurseSummaryResponse> {
    return this.http.get<PurseSummaryResponse>(`${this.base}/${userId}/purse`);
  }

  getTransactions(userId: number): Observable<PurseTransactionResponse[]> {
    return this.http.get<PurseTransactionResponse[]>(`${this.base}/${userId}/purse/transactions`);
  }

  loadPurseView(userId: number): Observable<{
    summary: PurseSummaryResponse;
    transactions: PurseTransactionResponse[];
  }> {
    return forkJoin({
      summary: this.getSummary(userId),
      transactions: this.getTransactions(userId),
    });
  }
}
