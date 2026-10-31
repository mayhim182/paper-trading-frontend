import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  Asset,
  AssetListFilter,
  AssetListFilterField,
  AssetListFilterOperator,
  AssetListSort,
  AssetListSortField,
  AssetStatus,
  AssetType,
  CreateAssetRequest,
  PatchAssetRequest,
} from '../../core/models/asset.model';
import { PtSelectComponent } from '../../core/components/pt-select.component';
import {
  assetStatusSelectOptions,
  assetTypeSelectOptions,
  sortPresetSelectOptions,
  toPtSelectOptions,
} from '../../core/components/pt-select-options';
import { AssetService } from '../../core/services/asset.service';
import { assetStatusBadgeClass } from '../../core/utils/semantic-tone.util';
import {
  formatAssetPrice,
  formatPriceAsOf,
  validateOptionalAssetPrice,
} from '../../core/utils/price.util';
import { AssetImportHistoryComponent } from './asset-import-history.component';
import { AssetImportComponent } from './asset-import.component';
import {
  ASSET_FILTER_FIELDS,
  defaultOperatorForField,
  FilterFieldConfig,
  filterFieldConfig,
  FilterValueKind,
} from './asset-list-filter.config';

interface SortPreset {
  id: string;
  label: string;
  field: AssetListSortField | '';
  direction: 'asc' | 'desc';
}

interface FilterChip {
  key: string;
  label: string;
}

const QUICK_SEARCH_CHIP_KEY = 'quick-name';
const QUICK_SEARCH_DEBOUNCE_MS = 400;

interface FilterRowDraft {
  id: number;
  field: AssetListFilterField;
  operator: AssetListFilterOperator;
  value: string;
}

type AssetsTab = 'catalog' | 'import' | 'history';

@Component({
  selector: 'app-assets',
  standalone: true,
  imports: [FormsModule, PtSelectComponent, AssetImportComponent, AssetImportHistoryComponent],
  templateUrl: './assets.component.html',
  styleUrl: './assets.component.scss',
})
export class AssetsComponent implements OnInit, OnDestroy {
  private readonly assetApi = inject(AssetService);
  private nextFilterRowId = 1;
  private quickSearchDebounceTimer: ReturnType<typeof setTimeout> | null = null;

  activeTab = signal<AssetsTab>('catalog');
  historyFocusImportId = signal<string | null>(null);

  assets = signal<Asset[]>([]);
  loading = signal(true);
  errorMessage = signal<string | null>(null);
  page = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);

  activeFilters = signal<AssetListFilter[]>([]);
  activeSorts = signal<AssetListSort[]>([]);
  filterChips = signal<FilterChip[]>([]);

  showCreateForm = signal(false);
  showFiltersPanel = signal(false);

  filterRows: FilterRowDraft[] = [this.newFilterRow()];
  quickSearch = '';

  sortPresetId = 'default';

  createModel: CreateAssetRequest = {
    assetIdentifierSymbol: '',
    assetName: '',
    assetType: 'EQUITY',
    status: 'ACTIVE',
  };
  /** Optional; blank creates the asset without a price. */
  createPrice: number | null = null;
  createLoading = signal(false);
  createError = signal<string | null>(null);
  createSuccess = signal<string | null>(null);

  editingId = signal<number | null>(null);
  editingAsset = signal<Asset | null>(null);
  patchStatus: AssetStatus = 'ACTIVE';
  patchPrice: number | null = null;
  /** Price is only sent when the field was edited, so a status-only save keeps the existing price timestamp. */
  patchPriceTouched = false;
  patchLoading = signal(false);
  patchError = signal<string | null>(null);

  readonly filterFields = ASSET_FILTER_FIELDS;
  readonly assetTypes: AssetType[] = ['EQUITY', 'FUTURE', 'OPTION'];
  readonly assetStatuses: AssetStatus[] = ['ACTIVE', 'INACTIVE'];
  readonly assetTypeOptions = assetTypeSelectOptions(this.assetTypes);
  readonly assetStatusOptions = assetStatusSelectOptions(this.assetStatuses);
  readonly filterFieldSelectOptions = ASSET_FILTER_FIELDS.map((f) => ({
    value: f.field,
    label: f.label,
  }));
  readonly sortPresets: SortPreset[] = [
    { id: 'default', label: 'ID (default)', field: '', direction: 'asc' },
    { id: 'symbol-asc', label: 'Symbol A → Z', field: 'assetIdentifierSymbol', direction: 'asc' },
    { id: 'symbol-desc', label: 'Symbol Z → A', field: 'assetIdentifierSymbol', direction: 'desc' },
    { id: 'name-asc', label: 'Name A → Z', field: 'assetName', direction: 'asc' },
    { id: 'name-desc', label: 'Name Z → A', field: 'assetName', direction: 'desc' },
    { id: 'price-asc', label: 'Price low → high', field: 'assetPrice', direction: 'asc' },
    { id: 'price-desc', label: 'Price high → low', field: 'assetPrice', direction: 'desc' },
    { id: 'status-asc', label: 'Status A → Z', field: 'status', direction: 'asc' },
  ];

  ngOnInit(): void {
    this.load(0);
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

  load(page: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.assetApi
      .listAssets({
        page,
        size: 20,
        filters: this.activeFilters(),
        sorts: this.activeSorts(),
      })
      .subscribe({
        next: (res) => {
          this.assets.set(res.content);
          this.page.set(res.page);
          this.totalPages.set(res.totalPages);
          this.totalElements.set(res.totalElements);
          this.loading.set(false);
        },
        error: (err) => {
          this.loading.set(false);
          this.errorMessage.set(err.error?.message ?? 'Could not load assets.');
        },
      });
  }

  applyListQuery(): void {
    this.cancelQuickSearchDebounce();
    const filters: AssetListFilter[] = [];
    const chips: FilterChip[] = [];

    const quickName = this.quickSearch.trim();
    if (quickName) {
      filters.push({
        field: 'assetName',
        operator: 'contains',
        value: quickName,
      });
      chips.push({
        key: QUICK_SEARCH_CHIP_KEY,
        label: `Name contains “${quickName}”`,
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
    const sorts: AssetListSort[] = [];
    if (preset.field) {
      sorts.push({ field: preset.field, direction: preset.direction });
    }

    this.activeFilters.set(filters);
    this.activeSorts.set(sorts);
    this.filterChips.set(chips);
    this.load(0);
  }

  onSortChange(): void {
    if (!this.loading()) {
      this.applyListQuery();
    }
  }

  sortSelectOptions(): ReturnType<typeof sortPresetSelectOptions> {
    return sortPresetSelectOptions(this.sortPresets);
  }

  operatorSelectOptions(row: FilterRowDraft) {
    return toPtSelectOptions(this.operatorsForRow(row));
  }

  clearFilters(): void {
    this.quickSearch = '';
    this.filterRows = [this.newFilterRow()];
    this.sortPresetId = 'default';
    this.activeFilters.set([]);
    this.activeSorts.set([]);
    this.filterChips.set([]);
    this.load(0);
  }

  removeChip(chipKey: string): void {
    if (chipKey === QUICK_SEARCH_CHIP_KEY) {
      this.quickSearch = '';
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
    row.operator = defaultOperatorForField(row.field);
    row.value = '';
  }

  onRowOperatorChange(row: FilterRowDraft): void {
    row.value = '';
  }

  operatorsForRow(row: FilterRowDraft): FilterFieldConfig['operators'] {
    return filterFieldConfig(row.field).operators;
  }

  valueKindForRow(row: FilterRowDraft): FilterValueKind {
    const kind = filterFieldConfig(row.field).valueKind;
    if (kind === 'assetType' || kind === 'assetStatus') {
      return row.operator === 'in' ? 'text' : kind;
    }
    return kind;
  }

  valuePlaceholder(row: FilterRowDraft): string {
    if (row.operator === 'in') {
      return row.field === 'assetType' ? 'EQUITY,FUTURE' : 'ACTIVE,INACTIVE';
    }
    if (filterFieldConfig(row.field).valueKind === 'number') {
      return 'e.g. 1500.25';
    }
    return 'Value';
  }

  setTab(tab: AssetsTab): void {
    this.activeTab.set(tab);
    if (tab === 'catalog') {
      this.load(this.page());
    }
    if (tab !== 'history') {
      this.historyFocusImportId.set(null);
    }
  }

  onImportFinished(importId: string): void {
    this.historyFocusImportId.set(importId);
    if (this.activeTab() === 'catalog') {
      this.load(this.page());
    }
  }

  toggleCreateForm(): void {
    this.showCreateForm.update((v) => !v);
    this.createError.set(null);
    this.createSuccess.set(null);
  }

  toggleFiltersPanel(): void {
    this.showFiltersPanel.update((v) => !v);
  }

  create(): void {
    if (!this.createModel.assetIdentifierSymbol.trim() || !this.createModel.assetName.trim()) {
      this.createError.set('Symbol and name are required.');
      return;
    }
    const priceError = validateOptionalAssetPrice(this.createPrice);
    if (priceError) {
      this.createError.set(priceError);
      return;
    }
    this.createLoading.set(true);
    this.createError.set(null);
    this.createSuccess.set(null);
    const body: CreateAssetRequest = {
      assetIdentifierSymbol: this.createModel.assetIdentifierSymbol.trim(),
      assetName: this.createModel.assetName.trim(),
      assetType: this.createModel.assetType,
      status: this.createModel.status,
    };
    if (this.createPrice != null && String(this.createPrice).trim() !== '') {
      body.assetPrice = Number(this.createPrice);
    }
    this.assetApi.createAsset(body).subscribe({
      next: (asset) => {
        this.createLoading.set(false);
        this.createSuccess.set(`Created ${asset.assetIdentifierSymbol}.`);
        this.createModel = {
          assetIdentifierSymbol: '',
          assetName: '',
          assetType: 'EQUITY',
          status: 'ACTIVE',
        };
        this.createPrice = null;
        this.showCreateForm.set(false);
        this.load(0);
      },
      error: (err) => {
        this.createLoading.set(false);
        this.createError.set(err.error?.message ?? 'Could not create asset.');
      },
    });
  }

  startEdit(asset: Asset): void {
    this.editingId.set(asset.assetId);
    this.editingAsset.set(null);
    this.patchError.set(null);
    this.patchLoading.set(true);
    this.assetApi.getAsset(asset.assetId).subscribe({
      next: (detail) => {
        this.editingAsset.set(detail);
        this.patchStatus = detail.status;
        this.patchPrice = detail.assetPrice;
        this.patchPriceTouched = false;
        this.patchLoading.set(false);
      },
      error: () => {
        this.patchLoading.set(false);
        this.patchError.set('Could not load asset details.');
        this.editingId.set(null);
      },
    });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.editingAsset.set(null);
    this.patchError.set(null);
  }

  savePatch(): void {
    const id = this.editingId();
    if (id == null) return;
    const body: PatchAssetRequest = { status: this.patchStatus };
    const priceText = this.patchPrice == null ? '' : String(this.patchPrice).trim();
    if (this.patchPriceTouched && priceText) {
      const priceError = validateOptionalAssetPrice(priceText);
      if (priceError) {
        this.patchError.set(priceError);
        return;
      }
      body.assetPrice = Number(priceText);
    } else if (this.patchPriceTouched && this.editingAsset()?.assetPrice != null) {
      this.patchError.set('A price cannot be cleared once set. Enter a positive price.');
      return;
    }
    this.patchLoading.set(true);
    this.patchError.set(null);
    this.assetApi.patchAsset(id, body).subscribe({
      next: () => {
        this.patchLoading.set(false);
        this.cancelEdit();
        this.load(this.page());
      },
      error: (err) => {
        this.patchLoading.set(false);
        this.patchError.set(err.error?.message ?? 'Could not update asset.');
      },
    });
  }

  statusClass = assetStatusBadgeClass;
  formatPrice = formatAssetPrice;
  formatPriceAsOf = formatPriceAsOf;

  typePillClass(type: AssetType): string {
    if (type === 'EQUITY') return 'type-pill type-equity';
    if (type === 'FUTURE') return 'type-pill type-future';
    return 'type-pill type-option';
  }

  private newFilterRow(): FilterRowDraft {
    const field: AssetListFilterField = 'assetIdentifierSymbol';
    return {
      id: this.nextFilterRowId++,
      field,
      operator: defaultOperatorForField(field),
      value: '',
    };
  }

  private filterRowLabel(row: FilterRowDraft): string {
    const fieldLabel = filterFieldConfig(row.field).label;
    const opLabel =
      filterFieldConfig(row.field).operators.find((o) => o.value === row.operator)?.label.toLowerCase() ??
      row.operator;
    return `${fieldLabel} ${opLabel} “${row.value.trim()}”`;
  }

  private cancelQuickSearchDebounce(): void {
    if (this.quickSearchDebounceTimer !== null) {
      clearTimeout(this.quickSearchDebounceTimer);
      this.quickSearchDebounceTimer = null;
    }
  }
}
