import { DatePipe } from '@angular/common';
import {
  Component,
  ElementRef,
  inject,
  input,
  OnDestroy,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { TradeImportHistoryItem, TradeImportResponse } from '../../core/models/trade.model';
import { TradeService } from '../../core/services/trade.service';
import { resolveImportPollFailure } from '../../core/utils/import-poll.util';
import { normalizeImportId } from '../../core/utils/trade-import-normalize.util';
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
  private detailRequestSeq = 0;

  private readonly detailPanel = viewChild<ElementRef<HTMLElement>>('detailPanel');

  readonly focusImportId = input<string | null>(null);

  history = signal<TradeImportHistoryItem[]>([]);
  historyLoading = signal(true);
  historyPage = signal(0);
  historyTotalPages = signal(0);

  selectedImport = signal<TradeImportResponse | null>(null);
  detailLoading = signal(false);
  detailError = signal<string | null>(null);
  detailPollNotice = signal<string | null>(null);
  polling = signal(false);
  errorMessage = signal<string | null>(null);

  readonly progressPercent = tradeImportProgressPercent;
  readonly importStatusClass = tradeImportStatusClass;
  readonly rowStatusClass = tradeImportRowStatusClass;

  ngOnInit(): void {
    this.loadHistory(0, () => {
      const id = this.focusImportId();
      if (id) {
        this.selectImportById(id);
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
        this.history.set(
          res.content.map((item) => ({
            ...item,
            importId: normalizeImportId(item.importId),
          })),
        );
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

  selectImport(job: TradeImportHistoryItem): void {
    this.selectImportById(job.importId, job);
  }

  selectImportById(importId: string, knownJob?: TradeImportHistoryItem): void {
    const id = normalizeImportId(importId);
    if (!id) {
      this.detailError.set('This import has no ID in the list response. Try refreshing the page.');
      return;
    }

    this.stopPolling();
    const requestSeq = ++this.detailRequestSeq;
    this.detailLoading.set(true);
    this.detailError.set(null);
    this.errorMessage.set(null);
    this.selectedImport.set(this.summaryDetailFromHistory(knownJob, id));

    this.tradeApi.getTradeImport(id).subscribe({
      next: (detail) => {
        if (requestSeq !== this.detailRequestSeq) {
          return;
        }
        this.selectedImport.set(detail);
        this.detailLoading.set(false);
        this.scrollDetailIntoView();
        if (!isTerminalTradeImportStatus(detail.status)) {
          this.startPolling(id);
        }
      },
      error: (err: { status?: number; error?: { message?: string } }) => {
        if (requestSeq !== this.detailRequestSeq) {
          return;
        }
        this.detailLoading.set(false);
        const message = err.error?.message ?? 'Could not load import details.';
        const status = err.status ? ` (HTTP ${err.status})` : '';
        this.detailError.set(`${message}${status}`);
        if (!this.selectedImport()) {
          this.selectedImport.set(this.summaryDetailFromHistory(knownJob, id));
        }
      },
    });
  }

  private summaryDetailFromHistory(
    job: TradeImportHistoryItem | undefined,
    importId: string,
  ): TradeImportResponse | null {
    if (!job) {
      return null;
    }
    return {
      importId,
      status: job.status,
      fileName: job.fileName,
      uploadedBy: job.uploadedBy,
      createdAt: job.createdAt,
      startedAt: job.startedAt ?? null,
      finishedAt: job.finishedAt,
      fatalError: job.fatalError ?? null,
      progress: job.progress ?? { processedRows: 0, totalRows: 0 },
      summary: job.summary ?? { totalRows: 0, successRows: 0, failedRows: 0 },
      rows: [],
    };
  }

  isSelected(importId: string): boolean {
    const selected = normalizeImportId(this.selectedImport()?.importId);
    const candidate = normalizeImportId(importId);
    return selected.length > 0 && selected === candidate;
  }

  private startPolling(importId: string): void {
    this.detailPollNotice.set(null);
    this.detailError.set(null);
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
      error: (err) => this.handlePollError(err),
    });
  }

  private handlePollError(err: unknown): void {
    const { timedOut, message } = resolveImportPollFailure(err);
    this.polling.set(false);
    if (timedOut) {
      this.detailPollNotice.set(message);
      this.detailError.set(null);
    } else {
      this.detailError.set(message);
    }
    this.stopPolling();
  }

  private stopPolling(): void {
    this.pollSub?.unsubscribe();
    this.pollSub = null;
  }

  private scrollDetailIntoView(): void {
    const el = this.detailPanel()?.nativeElement;
    if (!el) {
      return;
    }
    requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }
}
