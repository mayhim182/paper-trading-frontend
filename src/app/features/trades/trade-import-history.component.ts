import { DatePipe } from '@angular/common';
import { Component, inject, input, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { TradeImportHistoryItem, TradeImportResponse } from '../../core/models/trade.model';
import { TradeService } from '../../core/services/trade.service';
import {
  isTerminalTradeImportStatus,
  tradeImportProgressPercent,
  tradeImportRowStatusClass,
  tradeImportStatusClass,
} from './trade-import.ui';

@Component({
  selector: 'app-trade-import-history',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './trade-import-history.component.html',
  styleUrl: './trade-import-history.component.scss',
})
export class TradeImportHistoryComponent implements OnInit, OnDestroy {
  private readonly tradeApi = inject(TradeService);
  private pollSub: Subscription | null = null;

  readonly focusImportId = input<string | null>(null);

  history = signal<TradeImportHistoryItem[]>([]);
  historyLoading = signal(true);
  historyPage = signal(0);
  historyTotalPages = signal(0);

  selectedImport = signal<TradeImportResponse | null>(null);
  detailLoading = signal(false);
  polling = signal(false);
  errorMessage = signal<string | null>(null);

  readonly progressPercent = tradeImportProgressPercent;
  readonly importStatusClass = tradeImportStatusClass;
  readonly rowStatusClass = tradeImportRowStatusClass;

  ngOnInit(): void {
    this.loadHistory(0, () => {
      const id = this.focusImportId();
      if (id) {
        this.selectImport(id);
      }
    });
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }

  loadHistory(page: number, afterLoad?: () => void): void {
    this.historyLoading.set(true);
    this.tradeApi.listTradeImports(page, 15).subscribe({
      next: (res) => {
        this.history.set(res.content);
        this.historyPage.set(res.page);
        this.historyTotalPages.set(res.totalPages);
        this.historyLoading.set(false);
        afterLoad?.();
      },
      error: () => {
        this.historyLoading.set(false);
        this.errorMessage.set('Could not load import history.');
      },
    });
  }

  selectImport(importId: string): void {
    this.stopPolling();
    this.detailLoading.set(true);
    this.errorMessage.set(null);
    this.tradeApi.getTradeImport(importId).subscribe({
      next: (detail) => {
        this.selectedImport.set(detail);
        this.detailLoading.set(false);
        if (!isTerminalTradeImportStatus(detail.status)) {
          this.startPolling(importId);
        }
      },
      error: () => {
        this.detailLoading.set(false);
        this.errorMessage.set('Could not load import details.');
      },
    });
  }

  isSelected(importId: string): boolean {
    return this.selectedImport()?.importId === importId;
  }

  private startPolling(importId: string): void {
    this.polling.set(true);
    this.pollSub = this.tradeApi.pollTradeImport(importId).subscribe({
      next: (response) => {
        this.selectedImport.set(response);
        if (isTerminalTradeImportStatus(response.status)) {
          this.polling.set(false);
          this.stopPolling();
          this.loadHistory(this.historyPage());
        }
      },
      error: () => {
        this.polling.set(false);
        this.errorMessage.set('Could not refresh import status.');
        this.stopPolling();
      },
    });
  }

  private stopPolling(): void {
    this.pollSub?.unsubscribe();
    this.pollSub = null;
  }
}
