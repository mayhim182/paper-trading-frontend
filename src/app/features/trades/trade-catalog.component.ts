import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TradeTransaction } from '../../core/models/trade.model';
import { TradeService } from '../../core/services/trade.service';

@Component({
  selector: 'app-trade-catalog',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './trade-catalog.component.html',
  styleUrl: './trade-catalog.component.scss',
})
export class TradeCatalogComponent implements OnInit {
  private readonly tradeApi = inject(TradeService);

  loading = signal(true);
  errorMessage = signal<string | null>(null);
  trades = signal<TradeTransaction[]>([]);
  page = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);

  ngOnInit(): void {
    this.load(0);
  }

  load(page: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.tradeApi.listAll(page, 20).subscribe({
      next: (res) => {
        this.trades.set(res.content);
        this.page.set(res.page);
        this.totalPages.set(res.totalPages);
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Could not load trades.');
      },
    });
  }
}
