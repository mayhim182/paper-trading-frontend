import { Component, inject, OnDestroy, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { PurseImportResponse } from '../../core/models/purse.model';
import { PurseService } from '../../core/services/purse.service';
import {
  IMPORT_FILE_ACCEPT,
  importFileValidationError,
} from '../../core/utils/import-file.util';
import { messageFromHttpError } from '../../core/utils/http-error.util';
import { resolveImportPollFailure } from '../../core/utils/import-poll.util';
import {
  formatImportJobStatus,
  formatImportRowStatus,
} from '../../core/utils/import-labels.util';

@Component({
  selector: 'app-purse-import',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './purse-import.component.html',
  styleUrl: './purse-import.component.scss',
})
export class PurseImportComponent implements OnDestroy {
  private readonly purse = inject(PurseService);
  private pollSub: Subscription | null = null;

  readonly importFinished = output<string>();

  readonly importFileAccept = IMPORT_FILE_ACCEPT;
  readonly formatJobStatus = formatImportJobStatus;
  readonly formatRowStatus = formatImportRowStatus;

  selectedFile = signal<File | null>(null);
  uploading = signal(false);
  polling = signal(false);
  errorMessage = signal<string | null>(null);
  pollNotice = signal<string | null>(null);
  importResult = signal<PurseImportResponse | null>(null);

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    if (!file) {
      this.selectedFile.set(null);
      this.errorMessage.set(null);
      return;
    }
    const validationError = importFileValidationError(file);
    if (validationError) {
      this.selectedFile.set(null);
      this.errorMessage.set(validationError);
      input.value = '';
      return;
    }
    this.selectedFile.set(file);
    this.errorMessage.set(null);
  }

  upload(): void {
    const file = this.selectedFile();
    const validationError = importFileValidationError(file);
    if (validationError) {
      this.errorMessage.set(validationError);
      return;
    }

    this.stopPolling();
    this.uploading.set(true);
    this.errorMessage.set(null);
    this.pollNotice.set(null);
    this.importResult.set(null);

    this.purse.submitImport(file!).subscribe({
      next: (accepted) => {
        this.uploading.set(false);
        this.importResult.set(accepted);
        this.startPolling(accepted.importId);
      },
      error: (err) => {
        this.uploading.set(false);
        this.errorMessage.set(
          messageFromHttpError(
            err,
            'We could not upload the file. Sign in again or contact support if this continues.',
          ),
        );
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

  ngOnDestroy(): void {
    this.stopPolling();
  }

  private startPolling(importId: string): void {
    this.pollNotice.set(null);
    this.polling.set(true);
    this.pollSub = this.purse.pollImport(importId).subscribe({
      next: (response) => {
        this.importResult.set(response);
        if (this.isTerminal(response.status)) {
          this.polling.set(false);
          this.stopPolling();
          this.importFinished.emit(response.importId);
        }
      },
      error: (err) => this.handlePollError(err),
    });
  }

  private handlePollError(err: unknown): void {
    const { timedOut, message } = resolveImportPollFailure(
      err,
      'We could not refresh the processing status. Try reloading the page.',
    );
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
