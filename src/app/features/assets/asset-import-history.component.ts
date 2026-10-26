import { DatePipe } from '@angular/common';
import { Component, inject, input, OnDestroy, OnInit, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import {
  AssetImportHistoryItem,
  AssetImportResponse,
} from '../../core/models/asset-import.model';
import { AssetService } from '../../core/services/asset.service';
import { resolveImportPollFailure } from '../../core/utils/import-poll.util';
import {
  assetImportProgressPercent,
  assetImportRowStatusClass,
  assetImportStatusClass,
  isTerminalAssetImportStatus,
} from './asset-import.ui';

@Component({
  selector: 'app-asset-import-history',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './asset-import-history.component.html',
  styleUrl: './asset-import-history.component.scss',
})
export class AssetImportHistoryComponent implements OnInit, OnDestroy {
  private readonly assetApi = inject(AssetService);
  private pollSub: Subscription | null = null;

  /** When set, opens this import on load (e.g. after bulk upload). */
  readonly focusImportId = input<string | null>(null);

  history = signal<AssetImportHistoryItem[]>([]);
  historyLoading = signal(true);
  historyPage = signal(0);
  historyTotalPages = signal(0);

  selectedImport = signal<AssetImportResponse | null>(null);
  detailLoading = signal(false);
  polling = signal(false);
  errorMessage = signal<string | null>(null);
  detailPollNotice = signal<string | null>(null);

  readonly progressPercent = assetImportProgressPercent;
  readonly importStatusClass = assetImportStatusClass;
  readonly rowStatusClass = assetImportRowStatusClass;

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
    this.assetApi.listAssetImports(page, 15).subscribe({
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
    this.assetApi.getAssetImport(importId).subscribe({
      next: (detail) => {
        this.selectedImport.set(detail);
        this.detailLoading.set(false);
        if (!isTerminalAssetImportStatus(detail.status)) {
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
    this.pollSub = this.assetApi.pollAssetImport(importId).subscribe({
      next: (response) => {
        this.selectedImport.set(response);
        if (isTerminalAssetImportStatus(response.status)) {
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
