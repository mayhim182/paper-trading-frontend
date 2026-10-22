import { DatePipe } from '@angular/common';
import { Component, inject, OnDestroy, output, signal } from '@angular/core';
import { AssetImportResponse } from '../../core/models/asset-import.model';
import { AssetService } from '../../core/services/asset.service';
import {
  assetImportProgressPercent,
  assetImportStatusClass,
  assetImportRowStatusClass,
  isTerminalAssetImportStatus,
} from './asset-import.ui';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-asset-import',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './asset-import.component.html',
  styleUrl: './asset-import.component.scss',
})
export class AssetImportComponent implements OnDestroy {
  private readonly assetApi = inject(AssetService);
  private pollSub: Subscription | null = null;

  readonly importFinished = output<string>();

  selectedFile = signal<File | null>(null);
  uploading = signal(false);
  polling = signal(false);
  errorMessage = signal<string | null>(null);
  importResult = signal<AssetImportResponse | null>(null);

  readonly progressPercent = assetImportProgressPercent;
  readonly importStatusClass = assetImportStatusClass;
  readonly rowStatusClass = assetImportRowStatusClass;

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
      this.errorMessage.set('Choose a CSV, XLS, or XLSX file first.');
      return;
    }

    this.stopPolling();
    this.uploading.set(true);
    this.errorMessage.set(null);
    this.importResult.set(null);

    this.assetApi.submitAssetImport(file).subscribe({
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
    this.polling.set(true);
    this.pollSub = this.assetApi.pollAssetImport(importId).subscribe({
      next: (response) => {
        this.importResult.set(response);
        if (isTerminalAssetImportStatus(response.status)) {
          this.polling.set(false);
          this.stopPolling();
          this.importFinished.emit(response.importId);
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
