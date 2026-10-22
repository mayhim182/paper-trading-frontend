import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Asset } from '../../core/models/asset.model';
import { PurseSummaryResponse, PurseTransactionResponse } from '../../core/models/purse.model';
import { TradeTransaction } from '../../core/models/trade.model';
import { UserDetail } from '../../core/models/user.model';
import { AssetService } from '../../core/services/asset.service';
import { PurseService } from '../../core/services/purse.service';
import { ReportService } from '../../core/services/report.service';
import { TradeService } from '../../core/services/trade.service';
import { UserService } from '../../core/services/user.service';
import { Holding } from '../../core/models/asset.model';

type Tab = 'overview' | 'purse' | 'holdings' | 'trades' | 'reports';

const USER_DETAIL_TABS: Tab[] = ['overview', 'purse', 'holdings', 'trades', 'reports'];

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [RouterLink, FormsModule, DatePipe],
  templateUrl: './user-detail.component.html',
  styleUrl: './user-detail.component.scss',
})
export class UserDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly usersApi = inject(UserService);
  private readonly purseApi = inject(PurseService);
  private readonly tradeApi = inject(TradeService);
  private readonly assetApi = inject(AssetService);
  private readonly reportApi = inject(ReportService);

  userId = signal<number | null>(null);
  tab = signal<Tab>('overview');
  loading = signal(true);
  errorMessage = signal<string | null>(null);

  user = signal<UserDetail | null>(null);
  purseSummary = signal<PurseSummaryResponse | null>(null);
  purseTx = signal<PurseTransactionResponse[]>([]);
  holdings = signal<Holding[]>([]);
  trades = signal<TradeTransaction[]>([]);
  assets = signal<Asset[]>([]);

  reportFrom = '2020-01-01T00:00:00Z';
  reportTo = new Date().toISOString();
  reportPurse = signal<PurseTransactionResponse[]>([]);
  reportTrades = signal<TradeTransaction[]>([]);

  tradeAssetId = 0;
  tradeSide: 'BUY' | 'SELL' = 'BUY';
  tradeQty = '1';
  tradeAmount = '100';
  tradeSubmitting = signal(false);

  statusPatch = signal(false);

  ngOnInit(): void {
    this.assetApi.listAssets({ page: 0, size: 500 }).subscribe({ next: (res) => this.assets.set(res.content) });
    this.route.paramMap.subscribe((p) => {
      const id = Number(p.get('userId'));
      if (!Number.isFinite(id)) return;
      this.userId.set(id);
      this.reloadUser(id);
      this.applyTabFromRoute();
    });
    this.route.queryParamMap.subscribe(() => this.applyTabFromRoute());
  }

  private applyTabFromRoute(): void {
    if (this.userId() == null) return;
    const raw = this.route.snapshot.queryParamMap.get('tab');
    if (!raw || !USER_DETAIL_TABS.includes(raw as Tab)) {
      this.tab.set('overview');
      return;
    }
    this.setTab(raw as Tab);
  }

  setTab(t: Tab): void {
    this.tab.set(t);
    const id = this.userId();
    if (!id) return;
    if (t === 'purse') this.loadPurse(id);
    if (t === 'holdings') this.loadHoldings(id);
    if (t === 'trades') this.loadTrades(id);
  }

  reloadUser(id: number): void {
    this.loading.set(true);
    this.usersApi.getUser(id).subscribe({
      next: (u) => {
        this.user.set(u);
        this.loading.set(false);
        this.loadPurse(id);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('User not found.');
      },
    });
  }

  loadPurse(id: number): void {
    this.purseApi.loadPurseView(id).subscribe({
      next: ({ summary, transactions }) => {
        this.purseSummary.set(summary);
        this.purseTx.set(transactions);
      },
    });
  }

  loadHoldings(id: number): void {
    this.assetApi.getHoldings(id).subscribe({ next: (h) => this.holdings.set(h) });
  }

  loadTrades(id: number): void {
    this.tradeApi.listForUser(id, 0, 50).subscribe({
      next: (res) => this.trades.set(res.content),
    });
  }

  toggleInactive(): void {
    const u = this.user();
    const id = this.userId();
    if (!u || !id) return;
    const next = u.status === 'active' ? 'inactive' : 'active';
    this.statusPatch.set(true);
    this.usersApi.patchUser(id, { status: next }).subscribe({
      next: (updated) => {
        this.user.set(updated);
        this.statusPatch.set(false);
      },
      error: () => this.statusPatch.set(false),
    });
  }

  submitTrade(): void {
    const id = this.userId();
    if (!id || !this.tradeAssetId) return;
    this.tradeSubmitting.set(true);
    this.tradeApi
      .submitTrade(id, {
        assetId: this.tradeAssetId,
        side: this.tradeSide,
        quantity: this.tradeQty,
        transactionAmount: this.tradeAmount,
      })
      .subscribe({
        next: () => {
          this.tradeSubmitting.set(false);
          this.loadPurse(id);
          this.loadHoldings(id);
          this.loadTrades(id);
        },
        error: (err) => {
          this.tradeSubmitting.set(false);
          this.errorMessage.set(err.error?.message ?? 'Trade failed.');
        },
      });
  }

  runReports(): void {
    const id = this.userId();
    if (!id) return;
    this.reportApi.purseReport(id, this.reportFrom, this.reportTo).subscribe({
      next: (rows) => this.reportPurse.set(rows),
    });
    this.reportApi.transactionReport(id, this.reportFrom, this.reportTo).subscribe({
      next: (rows) => this.reportTrades.set(rows),
    });
    this.loadHoldings(id);
  }
}
