import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TradeSide, TradeTransaction } from '../../core/models/trade.model';
import { TradeService } from '../../core/services/trade.service';

export interface TradeCatalogStats {
  totalElements: number;
  onPage: number;
  buysOnPage: number;
  sellsOnPage: number;
  page: number;
  totalPages: number;
}

@Component({
  selector: 'app-trade-catalog',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './trade-catalog.component.html',
  styleUrl: './trade-catalog.component.scss',
})
export class TradeCatalogComponent implements OnInit {
  private readonly tradeApi = inject(TradeService);

  readonly statsChange = output<TradeCatalogStats>();

  loading = signal(true);
  errorMessage = signal<string | null>(null);
  trades = signal<TradeTransaction[]>([]);
  page = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);
  readonly pageSize = 20;

  ngOnInit(): void {
    this.load(0);
  }

  load(page: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.tradeApi.listAll(page, this.pageSize).subscribe({
      next: (res) => {
        this.trades.set(res.content);
        this.page.set(res.page);
        this.totalPages.set(res.totalPages);
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
        this.emitStats();
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Could not load trades.');
      },
    });
  }

  sideClass(side: TradeSide): string {
    return side === 'BUY' ? 'side-pill side-buy' : 'side-pill side-sell';
  }

  tradeUsername(t: TradeTransaction): string {
    const name = t.username?.trim();
    return name ? name : `User ${t.userId}`;
  }

  formatQuantity(value: string): string {
    const n = Number(value);
    if (!Number.isFinite(n)) return value;
    return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 4 }).format(n);
  }

  formatAmount(value: string): string {
    const n = Number(value);
    if (!Number.isFinite(n)) return value;
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);
  }

  private emitStats(): void {
    const trades = this.trades();
    this.statsChange.emit({
      totalElements: this.totalElements(),
      onPage: trades.length,
      buysOnPage: trades.filter((t) => t.transactionType === 'BUY').length,
      sellsOnPage: trades.filter((t) => t.transactionType === 'SELL').length,
      page: this.page(),
      totalPages: this.totalPages(),
    });
  }
}
