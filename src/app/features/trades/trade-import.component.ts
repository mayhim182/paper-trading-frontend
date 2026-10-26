import { DatePipe } from '@angular/common';
import { Component, inject, OnDestroy, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { TradeImportResponse } from '../../core/models/trade.model';
import { TradeService } from '../../core/services/trade.service';
import { resolveImportPollFailure } from '../../core/utils/import-poll.util';
import {
  isTerminalTradeImportStatus,
  tradeImportProgressPercent,
  tradeImportRowStatusClass,
  tradeImportStatusClass,
} from './trade-import.ui';

@Component({
  selector: 'app-trade-import',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './trade-import.component.html',
  styleUrl: './trade-import.component.scss',
})
export class TradeImportComponent implements OnDestroy {
  private readonly tradeApi = inject(TradeService);
  private pollSub: Subscription | null = null;

  readonly importFinished = output<string>();

  selectedFile = signal<File | null>(null);
  uploading = signal(false);
  polling = signal(false);
  errorMessage = signal<string | null>(null);
  pollNotice = signal<string | null>(null);
  importResult = signal<TradeImportResponse | null>(null);

  readonly progressPercent = tradeImportProgressPercent;
  readonly importStatusClass = tradeImportStatusClass;
  readonly rowStatusClass = tradeImportRowStatusClass;

  ngOnDestroy(): void {
    this.stopPolling();
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.selectedFile.set(file);
    this.errorMessage.set(null);
  }

  upload(): void {
    const file = this.selectedFile();
    if (!file) {
      this.errorMessage.set('Choose a CSV file first.');
      return;
    }

    this.stopPolling();
    this.uploading.set(true);
    this.errorMessage.set(null);
    this.pollNotice.set(null);
    this.importResult.set(null);

    this.tradeApi.submitTradeImport(file).subscribe({
      next: (accepted) => {
        this.uploading.set(false);
        this.importResult.set(accepted);
        this.startPolling(accepted.importId);
      },
      error: (err) => {
        this.uploading.set(false);
        this.errorMessage.set(err.error?.message ?? 'Upload failed.');
      },
    });
  }

  private startPolling(importId: string): void {
    this.pollNotice.set(null);
    this.polling.set(true);
    this.pollSub = this.tradeApi.pollTradeImport(importId).subscribe({
      next: (response) => {
        this.importResult.set(response);
        if (isTerminalTradeImportStatus(response.status)) {
          this.polling.set(false);
          this.stopPolling();
          this.importFinished.emit(response.importId);
        }
      },
      error: (err) => this.handlePollError(err),
    });
  }

  private handlePollError(err: unknown): void {
    const { timedOut, message } = resolveImportPollFailure(err);
    this.polling.set(false);
    if (timedOut) {
      this.pollNotice.set(message);
      this.errorMessage.set(null);
    } else {
      this.errorMessage.set(message);
    }
    this.stopPolling();
  }

  private stopPolling(): void {
    this.pollSub?.unsubscribe();
    this.pollSub = null;
  }
}
