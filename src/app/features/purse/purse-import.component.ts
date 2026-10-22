import { DatePipe } from '@angular/common';
import { Component, inject, OnDestroy, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { PurseImportResponse } from '../../core/models/purse.model';
import { PurseService } from '../../core/services/purse.service';
import {
  isTerminalPurseImportStatus,
  purseImportProgressPercent,
  purseImportRowStatusClass,
  purseImportStatusClass,
} from './purse-import.ui';

@Component({
  selector: 'app-purse-import',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './purse-import.component.html',
  styleUrl: './purse-import.component.scss',
})
export class PurseImportComponent implements OnDestroy {
  private readonly purse = inject(PurseService);
  private pollSub: Subscription | null = null;

  readonly importFinished = output<string>();

  selectedFile = signal<File | null>(null);
  uploading = signal(false);
  polling = signal(false);
  errorMessage = signal<string | null>(null);
  importResult = signal<PurseImportResponse | null>(null);

  readonly progressPercent = purseImportProgressPercent;
  readonly importStatusClass = purseImportStatusClass;
  readonly rowStatusClass = purseImportRowStatusClass;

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
    this.importResult.set(null);

    this.purse.submitImport(file).subscribe({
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
    this.pollSub = this.purse.pollImport(importId).subscribe({
      next: (response) => {
        this.importResult.set(response);
        if (isTerminalPurseImportStatus(response.status)) {
          this.polling.set(false);
          this.stopPolling();
          this.importFinished.emit(response.importId);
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
