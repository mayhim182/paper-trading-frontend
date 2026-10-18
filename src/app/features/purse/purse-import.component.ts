import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { PurseImportResponse } from '../../core/models/purse.model';
import { PurseService } from '../../core/services/purse.service';

@Component({
  selector: 'app-purse-import',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './purse-import.component.html',
  styleUrl: './purse-import.component.scss',
})
export class PurseImportComponent {
  private readonly purse = inject(PurseService);
  private pollSub: Subscription | null = null;

  selectedFile = signal<File | null>(null);
  uploading = signal(false);
  polling = signal(false);
  errorMessage = signal<string | null>(null);
  importResult = signal<PurseImportResponse | null>(null);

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
    this.importResult.set(null);

    this.purse.submitImport(file).subscribe({
      next: (accepted) => {
        this.uploading.set(false);
        this.importResult.set(accepted);
        this.startPolling(accepted.importId);
      },
      error: () => {
        this.uploading.set(false);
        this.errorMessage.set('Upload failed. Check that you are signed in and the API is running.');
      },
    });
  }

  progressPercent(result: PurseImportResponse): number | null {
    const total = result.progress?.totalRows ?? 0;
    const processed = result.progress?.processedRows ?? 0;
    if (total <= 0) {
      return null;
    }
    return Math.min(100, Math.round((processed / total) * 100));
  }

  isTerminal(status: string): boolean {
    return status === 'COMPLETED' || status === 'PARTIAL' || status === 'FAILED';
  }

  private startPolling(importId: string): void {
    this.polling.set(true);
    this.pollSub = this.purse.pollImport(importId).subscribe({
      next: (response) => {
        this.importResult.set(response);
        if (this.isTerminal(response.status)) {
          this.polling.set(false);
          this.stopPolling();
        }
      },
      error: () => {
        this.polling.set(false);
        this.errorMessage.set('Could not load import status.');
        this.stopPolling();
      },
    });
  }

  private stopPolling(): void {
    this.pollSub?.unsubscribe();
    this.pollSub = null;
  }
}
