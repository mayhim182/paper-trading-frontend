import { DatePipe } from '@angular/common';
import { Component, inject, input, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import {
  PurseImportHistoryItem,
  PurseImportResponse,
} from '../../core/models/purse.model';
import { PurseService } from '../../core/services/purse.service';
import { resolveImportPollFailure } from '../../core/utils/import-poll.util';
import {
  isTerminalPurseImportStatus,
  purseImportProgressPercent,
  purseImportRowStatusClass,
  purseImportStatusClass,
} from './purse-import.ui';

@Component({
  selector: 'app-purse-import-history',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './purse-import-history.component.html',
  styleUrl: './purse-import-history.component.scss',
})
export class PurseImportHistoryComponent implements OnInit, OnDestroy {
  private readonly purseApi = inject(PurseService);
  private pollSub: Subscription | null = null;

  readonly focusImportId = input<string | null>(null);

  history = signal<PurseImportHistoryItem[]>([]);
  historyLoading = signal(true);
  historyPage = signal(0);
  historyTotalPages = signal(0);

  selectedImport = signal<PurseImportResponse | null>(null);
  detailLoading = signal(false);
  polling = signal(false);
  errorMessage = signal<string | null>(null);
  detailPollNotice = signal<string | null>(null);

  readonly progressPercent = purseImportProgressPercent;
  readonly importStatusClass = purseImportStatusClass;
  readonly rowStatusClass = purseImportRowStatusClass;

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
    this.purseApi.listImports(page, 15).subscribe({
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
    this.detailPollNotice.set(null);
    this.purseApi.getImport(importId).subscribe({
      next: (detail) => {
        this.selectedImport.set(detail);
        this.detailLoading.set(false);
        if (!isTerminalPurseImportStatus(detail.status)) {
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
    this.detailPollNotice.set(null);
    this.polling.set(true);
    this.pollSub = this.purseApi.pollImport(importId).subscribe({
      next: (response) => {
        this.selectedImport.set(response);
        if (isTerminalPurseImportStatus(response.status)) {
          this.polling.set(false);
          this.stopPolling();
          this.loadHistory(this.historyPage());
        }
      },
      error: (err) => this.handlePollError(err),
    });
  }

  private handlePollError(err: unknown): void {
    const { timedOut, message } = resolveImportPollFailure(err);
    this.polling.set(false);
    if (timedOut) {
      this.detailPollNotice.set(message);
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
