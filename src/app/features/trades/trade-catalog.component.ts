import { DatePipe } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PtSelectComponent } from '../../core/components/pt-select.component';
import {
  TRADE_SIDE_FILTER_OPTIONS,
  sortPresetSelectOptions,
  toPtSelectOptions,
  tradeSideSelectOptions,
} from '../../core/components/pt-select-options';
import {
  TradeListFilter,
  TradeListSort,
  TradeSide,
  TradeTransaction,
} from '../../core/models/trade.model';
import { TradeService } from '../../core/services/trade.service';
import { featureFlags } from '../../core/config/feature-flags.config';
import { realisedPnlClass, realisedPnlLabel } from '../../core/utils/realised-pnl.util';
import { tradeSidePillClass } from '../../core/utils/semantic-tone.util';
import {
  TRADE_FILTER_FIELDS,
  TRADE_SIDES,
  TradeFilterFieldConfig,
  TradeFilterValueKind,
  defaultTradeOperatorForField,
  tradeFilterFieldConfig,
} from './trade-list-filter.config';

export interface TradeCatalogStats {
  totalElements: number;
  onPage: number;
  buysOnPage: number;
  sellsOnPage: number;
  page: number;
  totalPages: number;
  activeFilterCount: number;
}

interface SortPreset {
  id: string;
  label: string;
  field: TradeListSort['field'] | '';
  direction: 'asc' | 'desc';
}

interface FilterChip {
  key: string;
  label: string;
}

interface FilterRowDraft {
  id: number;
  field: TradeListFilter['field'];
  operator: TradeListFilter['operator'];
  value: string;
}

const QUICK_USER_CHIP_KEY = 'quick-username';
const QUICK_ASSET_CHIP_KEY = 'quick-asset-name';
const QUICK_SIDE_CHIP_KEY = 'quick-side';
const QUICK_FILTER_DEBOUNCE_MS = 400;

@Component({
  selector: 'app-trade-catalog',
  standalone: true,
  imports: [DatePipe, RouterLink, FormsModule, PtSelectComponent],
  templateUrl: './trade-catalog.component.html',
  styleUrl: './trade-catalog.component.scss',
})
export class TradeCatalogComponent implements OnInit, OnDestroy {
  private readonly tradeApi = inject(TradeService);
  private nextFilterRowId = 1;
  private quickFilterDebounceTimer: ReturnType<typeof setTimeout> | null = null;

  readonly statsChange = output<TradeCatalogStats>();
  readonly bulkImportEnabled = featureFlags.tradesBulkImport;

  loading = signal(true);
  errorMessage = signal<string | null>(null);
  trades = signal<TradeTransaction[]>([]);
  page = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);
  readonly pageSize = 20;

  activeFilters = signal<TradeListFilter[]>([]);
  activeSorts = signal<TradeListSort[]>([]);
  filterChips = signal<FilterChip[]>([]);

  filterUsername = '';
  filterAssetName = '';
  filterSide = '';
  sortPresetId = 'default';

  showFiltersPanel = signal(false);
  filterRows: FilterRowDraft[] = [this.newFilterRow()];

  readonly sideFilterOptions = TRADE_SIDE_FILTER_OPTIONS;
  readonly tradeSideOptions = tradeSideSelectOptions(TRADE_SIDES);
  readonly filterFields = TRADE_FILTER_FIELDS;
  readonly filterFieldSelectOptions = TRADE_FILTER_FIELDS.map((f) => ({
    value: f.field,
    label: f.label,
  }));

  readonly sortPresets: SortPreset[] = [
    { id: 'default', label: 'Time (newest first)', field: '', direction: 'desc' },
    { id: 'time-asc', label: 'Time oldest first', field: 'timestamp', direction: 'asc' },
    { id: 'time-desc', label: 'Time newest first', field: 'timestamp', direction: 'desc' },
    { id: 'amount-desc', label: 'Amount high → low', field: 'transactionAmount', direction: 'desc' },
    { id: 'amount-asc', label: 'Amount low → high', field: 'transactionAmount', direction: 'asc' },
    { id: 'qty-desc', label: 'Quantity high → low', field: 'quantity', direction: 'desc' },
    { id: 'user-asc', label: 'User ID low → high', field: 'userId', direction: 'asc' },
    { id: 'asset-asc', label: 'Asset ID low → high', field: 'assetId', direction: 'asc' },
    { id: 'side-asc', label: 'Side A → Z', field: 'transactionType', direction: 'asc' },
  ];

  ngOnInit(): void {
    this.applyListQuery();
  }

  ngOnDestroy(): void {
    this.cancelQuickFilterDebounce();
  }

  onQuickFilterInput(): void {
    this.cancelQuickFilterDebounce();
    this.quickFilterDebounceTimer = setTimeout(() => {
      this.quickFilterDebounceTimer = null;
      this.applyListQuery();
    }, QUICK_FILTER_DEBOUNCE_MS);
  }

  applyQuickIdFilters(): void {
    this.applyListQuery();
  }

  onSideFilterChange(): void {
    this.applyListQuery();
  }

  onSortChange(): void {
    if (!this.loading()) {
      this.applyListQuery();
    }
  }

  sortSelectOptions(): ReturnType<typeof sortPresetSelectOptions> {
    return sortPresetSelectOptions(this.sortPresets);
  }

  toggleFiltersPanel(): void {
    this.showFiltersPanel.update((v) => !v);
  }

  applyListQuery(): void {
    this.cancelQuickFilterDebounce();
    const filters: TradeListFilter[] = [];
    const chips: FilterChip[] = [];

    const username = this.filterUsername.trim();
    if (username) {
      filters.push({ field: 'username', operator: 'contains', value: username });
      chips.push({ key: QUICK_USER_CHIP_KEY, label: `Username contains “${username}”` });
    }

    const assetName = this.filterAssetName.trim();
    if (assetName) {
      filters.push({ field: 'assetName', operator: 'contains', value: assetName });
      chips.push({ key: QUICK_ASSET_CHIP_KEY, label: `Asset name contains “${assetName}”` });
    }

    if (this.filterSide) {
      filters.push({
        field: 'transactionType',
        operator: 'eq',
        value: this.filterSide,
      });
      chips.push({
        key: QUICK_SIDE_CHIP_KEY,
        label: `Side is ${this.filterSide}`,
      });
    }

    for (const row of this.filterRows) {
      const value = row.value.trim();
      if (!value) continue;
      filters.push({ field: row.field, operator: row.operator, value });
      chips.push({
        key: `row-${row.id}`,
        label: this.filterRowLabel(row),
      });
    }

    const preset = this.sortPresets.find((p) => p.id === this.sortPresetId) ?? this.sortPresets[0];
    const sorts: TradeListSort[] = [];
    if (preset.field) {
      sorts.push({ field: preset.field, direction: preset.direction });
    }

    this.activeFilters.set(filters);
    this.activeSorts.set(sorts);
    this.filterChips.set(chips);
    this.load(0);
  }

  load(page: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.tradeApi
      .listAll({
        page,
        size: this.pageSize,
        filters: this.activeFilters(),
        sorts: this.activeSorts(),
      })
      .subscribe({
        next: (res) => {
          this.trades.set(res.content);
          this.page.set(res.page);
          this.totalPages.set(res.totalPages);
          this.totalElements.set(res.totalElements);
          this.loading.set(false);
          this.emitStats();
        },
        error: (err) => {
          this.loading.set(false);
          this.errorMessage.set(err.error?.message ?? 'Could not load trades.');
        },
      });
  }

  removeChip(chipKey: string): void {
    if (chipKey === QUICK_USER_CHIP_KEY) {
      this.filterUsername = '';
    } else if (chipKey === QUICK_ASSET_CHIP_KEY) {
      this.filterAssetName = '';
    } else if (chipKey === QUICK_SIDE_CHIP_KEY) {
      this.filterSide = '';
    } else if (chipKey.startsWith('row-')) {
      const rowId = Number(chipKey.slice(4));
      const row = this.filterRows.find((r) => r.id === rowId);
      if (row) {
        row.value = '';
      }
      if (!this.filterRows.some((r) => r.value.trim())) {
        this.filterRows = [this.newFilterRow()];
      }
    }
    this.applyListQuery();
  }

  clearFilters(): void {
    this.filterUsername = '';
    this.filterAssetName = '';
    this.filterSide = '';
    this.filterRows = [this.newFilterRow()];
    this.sortPresetId = 'default';
    this.applyListQuery();
  }

  addFilterRow(): void {
    this.filterRows = [...this.filterRows, this.newFilterRow()];
  }

  removeFilterRow(rowId: number): void {
    if (this.filterRows.length === 1) {
      this.filterRows = [this.newFilterRow()];
      return;
    }
    this.filterRows = this.filterRows.filter((r) => r.id !== rowId);
  }

  onRowFieldChange(row: FilterRowDraft): void {
    row.operator = defaultTradeOperatorForField(row.field);
    row.value = '';
  }

  onRowOperatorChange(row: FilterRowDraft): void {
    row.value = '';
  }

  operatorsForRow(row: FilterRowDraft): TradeFilterFieldConfig['operators'] {
    return tradeFilterFieldConfig(row.field).operators;
  }

  operatorSelectOptions(row: FilterRowDraft) {
    return toPtSelectOptions(this.operatorsForRow(row));
  }

  valueKindForRow(row: FilterRowDraft): TradeFilterValueKind {
    const kind = tradeFilterFieldConfig(row.field).valueKind;
    if (kind === 'tradeSide' && row.operator === 'in') {
      return 'text';
    }
    return kind;
  }

  valuePlaceholder(row: FilterRowDraft): string {
    const kind = tradeFilterFieldConfig(row.field).valueKind;
    if (row.operator === 'in') {
      if (kind === 'tradeSide') return 'BUY,SELL';
      if (kind === 'long') return 'e.g. 1,2,3';
    }
    if (kind === 'instant') {
      return 'e.g. 2025-01-15T10:30:00Z';
    }
    if (kind === 'number') {
      return 'e.g. 1500.25';
    }
    return 'Value';
  }

  sideClass = tradeSidePillClass;
  realisedPnlLabel = realisedPnlLabel;
  realisedPnlClass = realisedPnlClass;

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

  private newFilterRow(): FilterRowDraft {
    const field = TRADE_FILTER_FIELDS[0].field;
    return {
      id: this.nextFilterRowId++,
      field,
      operator: defaultTradeOperatorForField(field),
      value: '',
    };
  }

  private filterRowLabel(row: FilterRowDraft): string {
    const fieldLabel = tradeFilterFieldConfig(row.field).label;
    const op = this.operatorsForRow(row).find((o) => o.value === row.operator)?.label ?? row.operator;
    return `${fieldLabel} ${op.toLowerCase()} “${row.value.trim()}”`;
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
      activeFilterCount: this.filterChips().length,
    });
  }

  private cancelQuickFilterDebounce(): void {
    if (this.quickFilterDebounceTimer != null) {
      clearTimeout(this.quickFilterDebounceTimer);
      this.quickFilterDebounceTimer = null;
    }
  }
}
