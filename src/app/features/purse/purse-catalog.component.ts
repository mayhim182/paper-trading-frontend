import { DatePipe } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  PurseBalanceListFilter,
  PurseBalanceListItem,
  PurseBalanceListSort,
} from '../../core/models/purse.model';
import { PurseService } from '../../core/services/purse.service';
import { PtSelectComponent } from '../../core/components/pt-select.component';
import {
  ACCOUNT_STATUS_FILTER_OPTIONS,
  sortPresetSelectOptions,
} from '../../core/components/pt-select-options';

export interface PurseCatalogStats {
  totalElements: number;
  onPage: number;
  activeOnPage: number;
  page: number;
  totalPages: number;
}

interface SortPreset {
  id: string;
  label: string;
  field: PurseBalanceListSort['field'] | '';
  direction: 'asc' | 'desc';
}

interface FilterChip {
  key: string;
  label: string;
}

const QUICK_SEARCH_CHIP_KEY = 'quick-name';
const QUICK_SEARCH_DEBOUNCE_MS = 400;

@Component({
  selector: 'app-purse-catalog',
  standalone: true,
  imports: [RouterLink, FormsModule, DatePipe, PtSelectComponent],
  templateUrl: './purse-catalog.component.html',
  styleUrl: './purse-catalog.component.scss',
})
export class PurseCatalogComponent implements OnInit, OnDestroy {
  private readonly purseApi = inject(PurseService);
  private quickSearchDebounceTimer: ReturnType<typeof setTimeout> | null = null;

  readonly statsChange = output<PurseCatalogStats>();

  loading = signal(true);
  errorMessage = signal<string | null>(null);
  rows = signal<PurseBalanceListItem[]>([]);
  page = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);
  readonly pageSize = 20;

  activeFilters = signal<PurseBalanceListFilter[]>([]);
  activeSorts = signal<PurseBalanceListSort[]>([]);
  filterChips = signal<FilterChip[]>([]);

  quickSearch = '';
  filterStatus = '';
  filterMinBalance = '';
  sortPresetId = 'default';

  readonly statusFilterOptions = ACCOUNT_STATUS_FILTER_OPTIONS;

  readonly sortPresets: SortPreset[] = [
    { id: 'default', label: 'Username (default)', field: '', direction: 'asc' },
    { id: 'balance-desc', label: 'Balance high → low', field: 'currentBalance', direction: 'desc' },
    { id: 'balance-asc', label: 'Balance low → high', field: 'currentBalance', direction: 'asc' },
    { id: 'username-asc', label: 'Username A → Z', field: 'username', direction: 'asc' },
    { id: 'username-desc', label: 'Username Z → A', field: 'username', direction: 'desc' },
    { id: 'updated-desc', label: 'Recently updated', field: 'balanceAsOf', direction: 'desc' },
  ];

  ngOnInit(): void {
    this.applyListQuery();
  }

  ngOnDestroy(): void {
    this.cancelQuickSearchDebounce();
  }

  onQuickSearchInput(): void {
    this.cancelQuickSearchDebounce();
    this.quickSearchDebounceTimer = setTimeout(() => {
      this.quickSearchDebounceTimer = null;
      this.applyListQuery();
    }, QUICK_SEARCH_DEBOUNCE_MS);
  }

  onSortChange(): void {
    this.applyListQuery();
  }

  sortSelectOptions(): ReturnType<typeof sortPresetSelectOptions> {
    return sortPresetSelectOptions(this.sortPresets);
  }

  onStatusFilterChange(): void {
    this.applyListQuery();
  }

  applyMinBalanceFilter(): void {
    this.applyListQuery();
  }

  applyListQuery(): void {
    this.cancelQuickSearchDebounce();
    const filters: PurseBalanceListFilter[] = [];
    const chips: FilterChip[] = [];

    const quickName = this.quickSearch.trim();
    if (quickName) {
      filters.push({ field: 'firstName', operator: 'contains', value: quickName });
      chips.push({
        key: QUICK_SEARCH_CHIP_KEY,
        label: `Name contains “${quickName}”`,
      });
    }

    if (this.filterStatus) {
      filters.push({ field: 'status', operator: 'eq', value: this.filterStatus });
      chips.push({
        key: 'status',
        label: `Status is ${this.filterStatus}`,
      });
    }

    const minBalance = this.filterMinBalance.trim();
    if (minBalance) {
      filters.push({ field: 'currentBalance', operator: 'gte', value: minBalance });
      chips.push({
        key: 'min-balance',
        label: `Balance ≥ ${minBalance}`,
      });
    }

    const preset = this.sortPresets.find((p) => p.id === this.sortPresetId) ?? this.sortPresets[0];
    const sorts: PurseBalanceListSort[] = [];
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
    this.purseApi
      .listBalances({
        page,
        size: this.pageSize,
        filters: this.activeFilters(),
        sorts: this.activeSorts(),
      })
      .subscribe({
        next: (res) => {
          this.rows.set(res.content);
          this.page.set(res.page);
          this.totalPages.set(res.totalPages);
          this.totalElements.set(res.totalElements);
          this.loading.set(false);
          this.emitStats();
        },
        error: (err) => {
          this.loading.set(false);
          this.errorMessage.set(err.error?.message ?? 'Could not load purse balances.');
        },
      });
  }

  removeChip(key: string): void {
    if (key === QUICK_SEARCH_CHIP_KEY) {
      this.quickSearch = '';
    } else if (key === 'status') {
      this.filterStatus = '';
    } else if (key === 'min-balance') {
      this.filterMinBalance = '';
    }
    this.applyListQuery();
  }

  clearFilters(): void {
    this.quickSearch = '';
    this.filterStatus = '';
    this.filterMinBalance = '';
    this.applyListQuery();
  }

  statusClass(status: string | null): string {
    if (status === 'active') return 'pt-badge pt-badge-active';
    if (status === 'archived') return 'pt-badge pt-badge-archived';
    return 'pt-badge pt-badge-inactive';
  }

  displayName(row: PurseBalanceListItem): string {
    const parts = [row.firstName, row.lastName].filter((p) => p?.trim());
    return parts.length ? parts.join(' ') : row.username;
  }

  initials(row: PurseBalanceListItem): string {
    const f = row.firstName?.trim()?.[0] ?? '';
    const l = row.lastName?.trim()?.[0] ?? '';
    if (f || l) return `${f}${l}`.toUpperCase();
    return row.username.slice(0, 2).toUpperCase();
  }

  avatarTone(userId: number): string {
    const tones = ['avatar-tone-a', 'avatar-tone-b', 'avatar-tone-c', 'avatar-tone-d', 'avatar-tone-e'];
    return tones[userId % tones.length];
  }

  formatBalance(value: string): string {
    const num = Number(value);
    if (!Number.isFinite(num)) return value;
    return num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  private cancelQuickSearchDebounce(): void {
    if (this.quickSearchDebounceTimer != null) {
      clearTimeout(this.quickSearchDebounceTimer);
      this.quickSearchDebounceTimer = null;
    }
  }

  private emitStats(): void {
    const rows = this.rows();
    this.statsChange.emit({
      totalElements: this.totalElements(),
      onPage: rows.length,
      activeOnPage: rows.filter((r) => r.status === 'active').length,
      page: this.page(),
      totalPages: this.totalPages(),
    });
  }
}
