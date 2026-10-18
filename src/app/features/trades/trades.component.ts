import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TradeImportResponse, TradeTransaction } from '../../core/models/trade.model';
import { TradeService } from '../../core/services/trade.service';

@Component({
  selector: 'app-trades',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './trades.component.html',
  styleUrl: './trades.component.scss',
})
export class TradesComponent implements OnInit {
  private readonly tradeApi = inject(TradeService);

  loading = signal(true);
  trades = signal<TradeTransaction[]>([]);
  importResult = signal<TradeImportResponse | null>(null);
  errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.reload();
  }

  reload(): void {
    this.loading.set(true);
    this.tradeApi.listAll(0, 50).subscribe({
      next: (res) => {
        this.trades.set(res.content);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Could not load trades.');
      },
    });
  }

  onFile(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.tradeApi.importCsv(file).subscribe({
      next: (res) => {
        this.importResult.set(res);
        this.reload();
      },
      error: () => this.errorMessage.set('Import failed.'),
    });
  }
}
