import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom, Observable } from 'rxjs';
import { Asset } from '../../core/models/asset.model';
import {
  PurseSummaryResponse,
  PurseTransactionResponse,
  PurseTransactionType,
} from '../../core/models/purse.model';
import { TradeTransaction } from '../../core/models/trade.model';
import {
  RealisedPnlSummaryResponse,
  BrokerageType,
  PatchUserRequest,
  UnrealisedPnlSummary,
  UserDetail,
  UserRole,
} from '../../core/models/user.model';
import { AssetService } from '../../core/services/asset.service';
import { PurseService } from '../../core/services/purse.service';
import { ReportService } from '../../core/services/report.service';
import { TradeService } from '../../core/services/trade.service';
import { UserService } from '../../core/services/user.service';
import { Holding } from '../../core/models/asset.model';
import { PtDatetimeComponent } from '../../core/components/pt-datetime.component';
import { PtSelectComponent, PtSelectOption } from '../../core/components/pt-select.component';
import {
  datetimeLocalToIsoInstant,
  nowDatetimeLocal,
  startOfTodayDatetimeLocal,
} from '../../core/utils/datetime-local.util';
import {
  purseTypePillClass,
  tradeSidePillClass,
  userStatusBadgeClass,
} from '../../core/utils/semantic-tone.util';
import { buildHoldingListOptions, HoldingPnlFilter } from '../../core/utils/holding-list-query.util';
import { formatAssetPrice, formatOptionalMoney, formatPriceAsOf } from '../../core/utils/price.util';
import {
  brokerageTypeLabel,
  formatBrokerageValue,
  validateBrokerageValue,
} from '../../core/utils/brokerage.util';
import {
  realisedPnlClass,
  realisedPnlLabel,
  signedPnlClass,
  signedPnlLabel,
} from '../../core/utils/realised-pnl.util';
import { buildUserReportTable, reportKindTitle } from '../../core/utils/user-report-table.util';
import { PagedListResponse } from '../../core/models/report.model';
import {
  holdingPnlFilterSelectOptions,
  holdingSortSelectOptions,
  holdingSortsFromPreset,
} from './holding-list.ui';

type Tab = 'overview' | 'purse' | 'holdings' | 'trades' | 'reports';
type UserReportKind = 'purse' | 'trades' | 'realisedPnl' | 'holdings';

interface UserReportOption {
  id: UserReportKind;
  title: string;
  description: string;
  needsDateRange: boolean;
}

const USER_DETAIL_TABS: Tab[] = ['overview', 'purse', 'holdings', 'trades', 'reports'];
const FORM_SUCCESS_DISMISS_MS = 5000;
const HOLDINGS_FILTER_DEBOUNCE_MS = 400;

const PURSE_TYPE_OPTIONS: PtSelectOption[] = [
  { value: 'CASH_IN', label: 'Cash in', hint: 'Credit this trader’s purse', tone: 'cash-in' },
  { value: 'CASH_OUT', label: 'Cash out', hint: 'Debit this trader’s purse', tone: 'cash-out' },
];

const TRADE_SIDE_OPTIONS: PtSelectOption[] = [
  { value: 'BUY', label: 'Buy', hint: 'Add shares to holdings', tone: 'buy' },
  { value: 'SELL', label: 'Sell', hint: 'Reduce holdings', tone: 'sell' },
];

const USER_REPORT_OPTIONS: UserReportOption[] = [
  {
    id: 'purse',
    title: 'Purse ledger',
    description: 'Cash-in and cash-out entries for a date range.',
    needsDateRange: true,
  },
  {
    id: 'trades',
    title: 'Trade transactions',
    description: 'Buy and sell executions for a date range.',
    needsDateRange: true,
  },
  {
    id: 'realisedPnl',
    title: 'Realised P&L',
    description: 'Sell executions with realised profit or loss in a date range.',
    needsDateRange: true,
  },
  {
    id: 'holdings',
    title: 'Holdings snapshot',
    description: 'Current open positions and cost basis (as of now).',
    needsDateRange: false,
  },
];

const REPORT_SELECT_OPTIONS: PtSelectOption[] = USER_REPORT_OPTIONS.map((o) => ({
  value: o.id,
  label: o.title,
  hint: o.description,
}));

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [RouterLink, FormsModule, DatePipe, PtSelectComponent, PtDatetimeComponent],
  templateUrl: './user-detail.component.html',
  styleUrl: './user-detail.component.scss',
})
export class UserDetailComponent implements OnInit, OnDestroy {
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
  realisedPnlSummary = signal<RealisedPnlSummaryResponse | null>(null);
  /** Kept apart from user(): only GET /users/{id} returns it, not the create/patch responses. */
  unrealisedPnlSummary = signal<UnrealisedPnlSummary | null>(null);
  purseTx = signal<PurseTransactionResponse[]>([]);
  holdings = signal<Holding[]>([]);
  holdingsLoading = signal(false);
  holdingsPage = signal(0);
  holdingsTotalElements = signal(0);
  holdingsTotalPages = signal(0);
  readonly holdingsPageSize = 20;
  holdingsAssetName = '';
  holdingsSortPresetId = 'default';
  holdingsPnlFilter: HoldingPnlFilter = 'all';
  readonly holdingSortOptions = holdingSortSelectOptions();
  readonly holdingPnlFilterOptions = holdingPnlFilterSelectOptions();
  trades = signal<TradeTransaction[]>([]);
  assets = signal<Asset[]>([]);
  assetsLoading = signal(false);
  assetsLoadError = signal<string | null>(null);

  reportFromLocal = startOfTodayDatetimeLocal();
  reportToLocal = nowDatetimeLocal();
  reportKind: UserReportKind = 'purse';
  reportExecuted = signal<UserReportKind | null>(null);
  reportRunning = signal(false);
  reportError = signal<string | null>(null);
  reportPdfDownloading = signal(false);
  reportPdfError = signal<string | null>(null);
  reportPurse = signal<PurseTransactionResponse[]>([]);
  reportTrades = signal<TradeTransaction[]>([]);
  reportRealisedPnl = signal<TradeTransaction[]>([]);
  reportHoldings = signal<Holding[]>([]);
  reportPage = signal(0);
  reportTotalElements = signal(0);
  reportTotalPages = signal(0);

  readonly reportPageSize = 20;
  readonly reportSelectOptions = REPORT_SELECT_OPTIONS;
  reportHoldingsAssetName = '';
  reportHoldingsSortPresetId = 'default';

  tradeAssetId = 0;
  tradeSide: 'BUY' | 'SELL' = 'BUY';
  tradeQty = '1';
  tradeUnitPrice = '10';
  tradeSubmitting = signal(false);
  tradeFormSuccess = signal<string | null>(null);
  tradeFormError = signal<string | null>(null);

  readonly purseTypeOptions = PURSE_TYPE_OPTIONS;
  readonly tradeSideOptions = TRADE_SIDE_OPTIONS;

  purseTxType: PurseTransactionType = 'CASH_IN';
  purseAmount = '';
  purseComment = '';
  purseSubmitting = signal(false);
  purseFormError = signal<string | null>(null);
  purseFormSuccess = signal<string | null>(null);

  statusPatch = signal(false);
  brokeragePatchLoading = signal(false);
  brokeragePatchError = signal<string | null>(null);
  brokeragePatchSuccess = signal<string | null>(null);
  brokerageEditValue: number | null = null;

  private purseSuccessDismissTimer: ReturnType<typeof setTimeout> | null = null;
  private tradeSuccessDismissTimer: ReturnType<typeof setTimeout> | null = null;
  private brokerageSuccessDismissTimer: ReturnType<typeof setTimeout> | null = null;
  private holdingsFilterDebounceTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.route.paramMap.subscribe((p) => {
      const id = Number(p.get('userId'));
      if (!Number.isFinite(id)) return;
      this.userId.set(id);
      this.reloadUser(id);
      this.applyTabFromRoute();
    });
    this.route.queryParamMap.subscribe(() => this.applyTabFromRoute());
  }

  ngOnDestroy(): void {
    this.clearPurseSuccessDismiss();
    this.clearTradeSuccessDismiss();
    this.clearBrokerageSuccessDismiss();
    this.cancelHoldingsFilterDebounce();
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
    if (t !== 'purse') {
      this.clearPurseSuccessDismiss();
      this.purseFormError.set(null);
    }
    if (t !== 'trades') {
      this.clearTradeSuccessDismiss();
      this.tradeFormError.set(null);
    }
    if (t !== 'reports') {
      this.reportKind = 'purse';
      this.resetReportRunState();
    }
    const id = this.userId();
    if (!id) return;
    if (t === 'purse') this.loadPurse(id);
    if (t === 'holdings') this.loadHoldings(id);
    if (t === 'trades') {
      this.loadTrades(id);
      this.loadTradeAssets();
    }
  }

  loadTradeAssets(): void {
    this.assetsLoading.set(true);
    this.assetsLoadError.set(null);
    this.assetApi
      .listAllAssets({
        filters: [{ field: 'status', operator: 'eq', value: 'ACTIVE' }],
        sorts: [{ field: 'assetIdentifierSymbol', direction: 'asc' }],
      })
      .subscribe({
        next: (list) => {
          this.assets.set(list);
          this.assetsLoading.set(false);
          if (list.length && this.tradeAssetId === 0) {
            this.tradeAssetId = list[0].assetId;
          }
        },
        error: (err) => {
          this.assets.set([]);
          this.assetsLoading.set(false);
          this.assetsLoadError.set(err.error?.message ?? 'Could not load assets for trading.');
        },
      });
  }

  reloadUser(id: number): void {
    this.loading.set(true);
    this.usersApi.getUser(id).subscribe({
      next: (u) => {
        this.user.set(u);
        this.unrealisedPnlSummary.set(u.unrealisedPnlSummary ?? null);
        this.brokerageEditValue = u.brokerageValue;
        this.brokeragePatchError.set(null);
        this.clearBrokerageSuccessDismiss();
        this.loading.set(false);
        this.loadPurse(id);
        this.loadHoldings(id);
        this.loadTrades(id);
        this.loadRealisedPnlSummary(id);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('User not found.');
      },
    });
  }

  statusClass = userStatusBadgeClass;

  roleClass(role: UserRole): string {
    if (role === 'ADMIN') return 'role-pill role-admin';
    return 'role-pill role-user';
  }

  initials(u: UserDetail): string {
    const f = u.firstName?.trim()?.[0] ?? '';
    const l = u.lastName?.trim()?.[0] ?? '';
    if (f || l) return `${f}${l}`.toUpperCase();
    return u.username.slice(0, 2).toUpperCase();
  }

  avatarTone(userId: number): string {
    const tones = ['avatar-tone-a', 'avatar-tone-b', 'avatar-tone-c', 'avatar-tone-d', 'avatar-tone-e'];
    return tones[userId % tones.length];
  }

  formatMoney(value: string): string {
    const num = Number(value);
    if (!Number.isFinite(num)) return value;
    return num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  formatBrokerageType = brokerageTypeLabel;
  formatBrokerage = formatBrokerageValue;

  brokerageTypeUiLabel(u: UserDetail): string {
    if (u.brokerageType === 'FIXED') {
      return brokerageTypeLabel('FIXED');
    }
    return 'Percentage';
  }

  brokerageValueFieldLabel(u: UserDetail): string {
    return u.brokerageType === 'FIXED' ? 'Brokerage amount (₹)' : 'Brokerage value (%)';
  }

  saveBrokerage(): void {
    const u = this.user();
    const id = this.userId();
    if (!u || id == null || this.brokerageEditValue == null) return;

    const value = Number(this.brokerageEditValue);
    const effectiveType: BrokerageType =
      u.brokerageType === 'FIXED' ? 'FIXED' : 'PERCENTAGE';
    const validationError = validateBrokerageValue(effectiveType, value);
    if (validationError) {
      this.brokeragePatchError.set(validationError);
      return;
    }

    const body: PatchUserRequest = { brokerageValue: value };
    if (effectiveType === 'PERCENTAGE') {
      body.brokerageType = 'PERCENTAGE';
    }

    this.brokeragePatchLoading.set(true);
    this.brokeragePatchError.set(null);
    this.clearBrokerageSuccessDismiss();
    this.usersApi.patchUser(id, body).subscribe({
      next: (updated) => {
        this.user.set(updated);
        this.brokerageEditValue = updated.brokerageValue;
        this.brokeragePatchLoading.set(false);
        this.showBrokerageSuccess(
          `Brokerage saved: ${formatBrokerageValue(updated.brokerageType, updated.brokerageValue)} (${brokerageTypeLabel(updated.brokerageType)}).`,
        );
      },
      error: (err) => {
        this.brokeragePatchLoading.set(false);
        this.brokeragePatchError.set(err.error?.message ?? 'Could not update brokerage.');
      },
    });
  }

  tradeSideClass = tradeSidePillClass;

  purseTypeClass = purseTypePillClass;

  realisedPnlLabel = realisedPnlLabel;
  realisedPnlClass = realisedPnlClass;

  tradeAssetOptions(): PtSelectOption[] {
    return this.assets().map((a) => ({
      value: a.assetId,
      label: a.assetIdentifierSymbol,
      hint: a.assetName,
    }));
  }

  loadPurse(id: number): void {
    this.purseApi.loadPurseView(id).subscribe({
      next: ({ summary, transactions }) => {
        this.purseSummary.set(summary);
        this.purseTx.set(transactions);
      },
      error: () => {
        this.purseSummary.set(null);
        this.purseTx.set([]);
      },
    });
  }

  loadRealisedPnlSummary(id: number): void {
    this.usersApi.getRealisedPnlSummary(id).subscribe({
      next: (summary) => this.realisedPnlSummary.set(summary),
      error: () => this.realisedPnlSummary.set(null),
    });
  }

  /** Re-reads only the unrealised summary (e.g. after a trade changed holdings); other user fields are untouched. */
  loadUnrealisedPnlSummary(id: number): void {
    this.usersApi.getUser(id).subscribe({
      next: (u) => this.unrealisedPnlSummary.set(u.unrealisedPnlSummary ?? null),
      error: () => this.unrealisedPnlSummary.set(null),
    });
  }

  signedPnlLabel = signedPnlLabel;
  signedPnlClass = signedPnlClass;
  formatPrice = formatAssetPrice;
  formatOptionalMoney = formatOptionalMoney;
  formatPriceAsOf = formatPriceAsOf;

  submitPurseTransaction(): void {
    const id = this.userId();
    if (!id || !this.user()) return;

    this.purseFormError.set(null);
    this.clearPurseSuccessDismiss();
    const amountRaw = this.purseAmount.trim();
    if (!amountRaw) {
      this.purseFormError.set('Enter an amount.');
      return;
    }
    const amountNum = Number(amountRaw);
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      this.purseFormError.set('Amount must be a positive number.');
      return;
    }

    const comment = this.purseComment.trim();
    this.purseSubmitting.set(true);
    this.purseApi
      .postTransaction({
        userId: id,
        transactionType: this.purseTxType,
        amount: amountRaw,
        comment: comment.length ? comment : undefined,
      })
      .subscribe({
        next: (tx) => {
          this.purseSubmitting.set(false);
          this.purseAmount = '';
          this.purseComment = '';
          const typeLabel = tx.transactionType === 'CASH_IN' ? 'Cash in' : 'Cash out';
          this.showPurseSuccess(
            `${typeLabel} of ₹${tx.amount} posted successfully. New balance: ₹${tx.balance}.`,
          );
          this.loadPurse(id);
        },
        error: (err) => {
          this.purseSubmitting.set(false);
          this.purseFormError.set(err.error?.message ?? 'Purse transaction failed.');
        },
      });
  }

  private showPurseSuccess(message: string): void {
    this.clearPurseSuccessDismiss();
    this.purseFormSuccess.set(message);
    this.purseSuccessDismissTimer = setTimeout(() => {
      this.purseFormSuccess.set(null);
      this.purseSuccessDismissTimer = null;
    }, FORM_SUCCESS_DISMISS_MS);
  }

  private clearPurseSuccessDismiss(): void {
    if (this.purseSuccessDismissTimer != null) {
      clearTimeout(this.purseSuccessDismissTimer);
      this.purseSuccessDismissTimer = null;
    }
    this.purseFormSuccess.set(null);
  }

  private showTradeSuccess(message: string): void {
    this.clearTradeSuccessDismiss();
    this.tradeFormSuccess.set(message);
    this.tradeSuccessDismissTimer = setTimeout(() => {
      this.tradeFormSuccess.set(null);
      this.tradeSuccessDismissTimer = null;
    }, FORM_SUCCESS_DISMISS_MS);
  }

  private clearTradeSuccessDismiss(): void {
    if (this.tradeSuccessDismissTimer != null) {
      clearTimeout(this.tradeSuccessDismissTimer);
      this.tradeSuccessDismissTimer = null;
    }
    this.tradeFormSuccess.set(null);
  }

  private showBrokerageSuccess(message: string): void {
    this.clearBrokerageSuccessDismiss();
    this.brokeragePatchSuccess.set(message);
    this.brokerageSuccessDismissTimer = setTimeout(() => {
      this.brokeragePatchSuccess.set(null);
      this.brokerageSuccessDismissTimer = null;
    }, FORM_SUCCESS_DISMISS_MS);
  }

  private clearBrokerageSuccessDismiss(): void {
    if (this.brokerageSuccessDismissTimer != null) {
      clearTimeout(this.brokerageSuccessDismissTimer);
      this.brokerageSuccessDismissTimer = null;
    }
    this.brokeragePatchSuccess.set(null);
  }

  onHoldingsAssetNameInput(): void {
    this.cancelHoldingsFilterDebounce();
    this.holdingsFilterDebounceTimer = setTimeout(() => {
      this.holdingsFilterDebounceTimer = null;
      const id = this.userId();
      if (id && this.tab() === 'holdings') {
        this.loadHoldings(id, 0);
      }
    }, HOLDINGS_FILTER_DEBOUNCE_MS);
  }

  onHoldingsSortChange(): void {
    const id = this.userId();
    if (id && this.tab() === 'holdings' && !this.holdingsLoading()) {
      this.loadHoldings(id, 0);
    }
  }

  onHoldingsPnlFilterChange(): void {
    this.onHoldingsSortChange();
  }

  holdingsFilterActive(): boolean {
    return !!this.holdingsAssetName.trim() || this.holdingsPnlFilter !== 'all';
  }

  applyHoldingsFilters(): void {
    const id = this.userId();
    if (id) {
      this.loadHoldings(id, 0);
    }
  }

  loadHoldings(id: number, page = 0): void {
    this.cancelHoldingsFilterDebounce();
    this.holdingsLoading.set(true);
    this.assetApi.listHoldings(id, this.holdingsListOptions(page)).subscribe({
      next: (res) => {
        this.holdings.set(res.content);
        this.holdingsPage.set(res.page);
        this.holdingsTotalElements.set(res.totalElements);
        this.holdingsTotalPages.set(res.totalPages);
        this.holdingsLoading.set(false);
      },
      error: () => {
        this.holdings.set([]);
        this.holdingsTotalElements.set(0);
        this.holdingsTotalPages.set(0);
        this.holdingsLoading.set(false);
      },
    });
  }

  loadHoldingsPage(page: number): void {
    const id = this.userId();
    const totalPages = this.holdingsTotalPages() || 1;
    if (!id || page < 0 || page >= totalPages) {
      return;
    }
    this.loadHoldings(id, page);
  }

  loadTrades(id: number): void {
    this.tradeApi.listForUser(id, { page: 0, size: 50 }).subscribe({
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

    this.tradeFormError.set(null);
    this.clearTradeSuccessDismiss();
    this.tradeSubmitting.set(true);
    this.tradeApi
      .submitTrade(id, {
        assetId: this.tradeAssetId,
        side: this.tradeSide,
        quantity: this.tradeQty,
        unitPrice: this.tradeUnitPrice,
      })
      .subscribe({
        next: (tx) => {
          this.tradeSubmitting.set(false);
          const assetLabel = tx.assetName?.trim() || `asset #${tx.assetId}`;
          let successMsg = `${tx.transactionType} ${tx.quantity} ${assetLabel} posted successfully. Total: ₹${this.formatMoney(String(tx.transactionAmount))}.`;
          const pnl = tx.realisedPnl;
          if (tx.transactionType === 'SELL' && pnl != null && String(pnl).trim() !== '') {
            successMsg += ` Realised P&L: ${realisedPnlLabel(pnl, 'SELL')}.`;
          }
          this.showTradeSuccess(successMsg);
          this.loadPurse(id);
          this.loadHoldings(id);
          this.loadTrades(id);
          this.loadRealisedPnlSummary(id);
          this.loadUnrealisedPnlSummary(id);
        },
        error: (err) => {
          this.tradeSubmitting.set(false);
          this.tradeFormError.set(err.error?.message ?? 'Trade failed.');
        },
      });
  }

  onReportKindChange(): void {
    this.resetReportRunState();
  }

  runSelectedReport(): void {
    const kind = this.reportKind;
    if (!this.userId()) {
      return;
    }

    if (kind !== 'holdings') {
      const fromIso = datetimeLocalToIsoInstant(this.reportFromLocal);
      const toIso = datetimeLocalToIsoInstant(this.reportToLocal);
      if (!fromIso || !toIso) {
        this.reportError.set('Enter valid start and end dates.');
        return;
      }
      if (new Date(fromIso).getTime() > new Date(toIso).getTime()) {
        this.reportError.set('Start must be before end.');
        return;
      }
    }

    this.reportError.set(null);
    this.reportExecuted.set(null);
    this.reportPurse.set([]);
    this.reportTrades.set([]);
    this.reportRealisedPnl.set([]);
    this.reportHoldings.set([]);
    this.reportPage.set(0);
    this.reportTotalElements.set(0);
    this.reportTotalPages.set(0);
    this.fetchReport(0, kind);
  }

  loadReportPage(page: number): void {
    const kind = this.reportExecuted();
    const totalPages = this.reportTotalPages() || 1;
    if (!kind || page < 0 || page >= totalPages) {
      return;
    }
    this.fetchReport(page, kind);
  }

  private fetchReport(page: number, kind: UserReportKind): void {
    const id = this.userId();
    if (!id) {
      return;
    }

    this.reportRunning.set(true);
    this.reportError.set(null);

    const fail = (err: { error?: { message?: string } }) => {
      this.reportRunning.set(false);
      this.reportError.set(err.error?.message ?? 'Report failed.');
    };

    const size = this.reportPageSize;

    if (kind === 'purse') {
      const fromIso = datetimeLocalToIsoInstant(this.reportFromLocal);
      const toIso = datetimeLocalToIsoInstant(this.reportToLocal);
      if (!fromIso || !toIso) {
        this.reportRunning.set(false);
        return;
      }
      this.reportApi.purseReport(id, fromIso, toIso, page, size).subscribe({
        next: (res) => {
          this.reportPurse.set(res.content);
          this.applyReportPage(res, kind);
        },
        error: fail,
      });
      return;
    }

    if (kind === 'trades') {
      const fromIso = datetimeLocalToIsoInstant(this.reportFromLocal);
      const toIso = datetimeLocalToIsoInstant(this.reportToLocal);
      if (!fromIso || !toIso) {
        this.reportRunning.set(false);
        return;
      }
      this.reportApi.transactionReport(id, fromIso, toIso, page, size).subscribe({
        next: (res) => {
          this.reportTrades.set(res.content);
          this.applyReportPage(res, kind);
        },
        error: fail,
      });
      return;
    }

    if (kind === 'realisedPnl') {
      const fromIso = datetimeLocalToIsoInstant(this.reportFromLocal);
      const toIso = datetimeLocalToIsoInstant(this.reportToLocal);
      if (!fromIso || !toIso) {
        this.reportRunning.set(false);
        return;
      }
      this.reportApi.realisedPnlReport(id, fromIso, toIso, page, size).subscribe({
        next: (res) => {
          this.reportRealisedPnl.set(res.content);
          this.applyReportPage(res, kind);
        },
        error: fail,
      });
      return;
    }

    this.reportApi.holdingsReport(id, this.reportHoldingsListOptions(page)).subscribe({
      next: (res) => {
        this.reportHoldings.set(res.content);
        this.applyReportPage(res, kind);
      },
      error: fail,
    });
  }

  private applyReportPage(
    res: { page: number; totalElements: number; totalPages: number },
    kind: UserReportKind,
  ): void {
    this.reportPage.set(res.page);
    this.reportTotalElements.set(res.totalElements);
    this.reportTotalPages.set(res.totalPages);
    this.reportExecuted.set(kind);
    this.reportRunning.set(false);
  }

  reportCurrentPageRowCount(): number {
    const kind = this.reportExecuted();
    if (kind === 'purse') return this.reportPurse().length;
    if (kind === 'trades') return this.reportTrades().length;
    if (kind === 'realisedPnl') return this.reportRealisedPnl().length;
    if (kind === 'holdings') return this.reportHoldings().length;
    return 0;
  }

  executedReportTitle(): string {
    const kind = this.reportExecuted();
    return kind ? reportKindTitle(kind) : 'Report';
  }

  async downloadReportPdf(scope: 'current' | 'all'): Promise<void> {
    const kind = this.reportExecuted();
    const id = this.userId();
    const user = this.user();
    if (!kind || id == null || !user) {
      return;
    }

    this.reportPdfDownloading.set(true);
    this.reportPdfError.set(null);

    try {
      let purse: PurseTransactionResponse[] = [];
      let trades: TradeTransaction[] = [];
      let realised: TradeTransaction[] = [];
      let holdings: Holding[] = [];

      if (scope === 'current') {
        purse = this.reportPurse();
        trades = this.reportTrades();
        realised = this.reportRealisedPnl();
        holdings = this.reportHoldings();
      } else {
        const rows = await this.fetchAllReportRows(kind, id);
        if (kind === 'purse') purse = rows as PurseTransactionResponse[];
        else if (kind === 'trades') trades = rows as TradeTransaction[];
        else if (kind === 'realisedPnl') realised = rows as TradeTransaction[];
        else holdings = rows as Holding[];
      }

      const { headers, rows: tableRows } = buildUserReportTable(
        kind,
        purse,
        trades,
        realised,
        holdings,
      );

      const totalPages = this.reportTotalPages() || 1;
      const scopeLabel =
        scope === 'current'
          ? `This page only (page ${this.reportPage() + 1} of ${totalPages})`
          : `All pages (${this.reportTotalElements()} rows)`;

      const { downloadUserReportPdf } = await import('../../core/utils/user-report-pdf.util');
      downloadUserReportPdf(
        {
          title: reportKindTitle(kind),
          username: user.username,
          userId: id,
          rangeLabel: this.reportPdfRangeLabel(kind),
          scopeLabel,
          generatedAt: new Date().toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short',
          }),
        },
        headers,
        tableRows,
      );
    } catch {
      this.reportPdfError.set('Could not generate PDF. Try again.');
    } finally {
      this.reportPdfDownloading.set(false);
    }
  }

  private reportPdfRangeLabel(kind: UserReportKind): string {
    if (kind === 'holdings') {
      return 'Snapshot — current open positions (date range not applied)';
    }
    const fromIso = datetimeLocalToIsoInstant(this.reportFromLocal);
    const toIso = datetimeLocalToIsoInstant(this.reportToLocal);
    if (!fromIso || !toIso) {
      return 'Date range as selected in report';
    }
    const fmt: Intl.DateTimeFormatOptions = { dateStyle: 'medium', timeStyle: 'short' };
    return `Range: ${new Date(fromIso).toLocaleString('en-IN', fmt)} – ${new Date(toIso).toLocaleString('en-IN', fmt)}`;
  }

  private async fetchAllReportRows(kind: UserReportKind, userId: number): Promise<unknown[]> {
    const totalPages = this.reportTotalPages();
    const all: unknown[] = [];
    for (let page = 0; page < totalPages; page++) {
      const res = await firstValueFrom(this.reportPageRequest$(userId, kind, page));
      all.push(...res.content);
    }
    return all;
  }

  private reportPageRequest$(
    userId: number,
    kind: UserReportKind,
    page: number,
  ): Observable<
    PagedListResponse<PurseTransactionResponse | TradeTransaction | Holding>
  > {
    const size = this.reportPageSize;
    if (kind === 'purse') {
      const fromIso = datetimeLocalToIsoInstant(this.reportFromLocal)!;
      const toIso = datetimeLocalToIsoInstant(this.reportToLocal)!;
      return this.reportApi.purseReport(userId, fromIso, toIso, page, size);
    }
    if (kind === 'trades') {
      const fromIso = datetimeLocalToIsoInstant(this.reportFromLocal)!;
      const toIso = datetimeLocalToIsoInstant(this.reportToLocal)!;
      return this.reportApi.transactionReport(userId, fromIso, toIso, page, size);
    }
    if (kind === 'realisedPnl') {
      const fromIso = datetimeLocalToIsoInstant(this.reportFromLocal)!;
      const toIso = datetimeLocalToIsoInstant(this.reportToLocal)!;
      return this.reportApi.realisedPnlReport(userId, fromIso, toIso, page, size);
    }
    return this.reportApi.holdingsReport(userId, this.reportHoldingsListOptions(page));
  }

  private resetReportRunState(): void {
    this.reportExecuted.set(null);
    this.reportRunning.set(false);
    this.reportError.set(null);
    this.reportPdfError.set(null);
    this.reportPurse.set([]);
    this.reportTrades.set([]);
    this.reportRealisedPnl.set([]);
    this.reportHoldings.set([]);
    this.reportPage.set(0);
    this.reportTotalElements.set(0);
    this.reportTotalPages.set(0);
  }

  private holdingsListOptions(page: number) {
    return buildHoldingListOptions(page, this.holdingsPageSize, {
      assetNameContains: this.holdingsAssetName,
      unrealisedPnl: this.holdingsPnlFilter,
      sorts: holdingSortsFromPreset(this.holdingsSortPresetId),
    });
  }

  private reportHoldingsListOptions(page: number) {
    return buildHoldingListOptions(page, this.reportPageSize, {
      assetNameContains: this.reportHoldingsAssetName,
      sorts: holdingSortsFromPreset(this.reportHoldingsSortPresetId),
    });
  }

  private cancelHoldingsFilterDebounce(): void {
    if (this.holdingsFilterDebounceTimer != null) {
      clearTimeout(this.holdingsFilterDebounceTimer);
      this.holdingsFilterDebounceTimer = null;
    }
  }
}
