import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  Asset,
  AssetStatus,
  AssetType,
  CreateAssetRequest,
} from '../../core/models/asset.model';
import { AssetService } from '../../core/services/asset.service';

@Component({
  selector: 'app-assets',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './assets.component.html',
  styleUrl: './assets.component.scss',
})
export class AssetsComponent implements OnInit {
  private readonly assetApi = inject(AssetService);

  assets = signal<Asset[]>([]);
  loading = signal(true);
  errorMessage = signal<string | null>(null);
  page = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);

  createModel: CreateAssetRequest = {
    assetIdentifierSymbol: '',
    assetName: '',
    assetType: 'EQUITY',
    assetPrice: 0,
    status: 'ACTIVE',
  };
  createLoading = signal(false);
  createError = signal<string | null>(null);
  createSuccess = signal<string | null>(null);

  editingId = signal<number | null>(null);
  editingAsset = signal<Asset | null>(null);
  patchPrice = '';
  patchStatus: AssetStatus = 'ACTIVE';
  patchLoading = signal(false);
  patchError = signal<string | null>(null);

  readonly assetTypes: AssetType[] = ['EQUITY', 'FUTURE', 'OPTION'];
  readonly assetStatuses: AssetStatus[] = ['ACTIVE', 'INACTIVE', 'DELISTED'];

  ngOnInit(): void {
    this.load(0);
  }

  load(page: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.assetApi.listAssets(page, 20).subscribe({
      next: (res) => {
        this.assets.set(res.content);
        this.page.set(res.page);
        this.totalPages.set(res.totalPages);
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Could not load assets.');
      },
    });
  }

  create(): void {
    const price = Number(this.createModel.assetPrice);
    if (!this.createModel.assetIdentifierSymbol.trim() || !this.createModel.assetName.trim() || price <= 0) {
      this.createError.set('Symbol, name, and a positive price are required.');
      return;
    }
    this.createLoading.set(true);
    this.createError.set(null);
    this.createSuccess.set(null);
    const body: CreateAssetRequest = {
      assetIdentifierSymbol: this.createModel.assetIdentifierSymbol.trim(),
      assetName: this.createModel.assetName.trim(),
      assetType: this.createModel.assetType,
      assetPrice: price,
      status: this.createModel.status,
    };
    this.assetApi.createAsset(body).subscribe({
      next: (asset) => {
        this.createLoading.set(false);
        this.createSuccess.set(`Created ${asset.assetIdentifierSymbol}.`);
        this.createModel = {
          assetIdentifierSymbol: '',
          assetName: '',
          assetType: 'EQUITY',
          assetPrice: 0,
          status: 'ACTIVE',
        };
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
        this.patchPrice = String(detail.assetPrice);
        this.patchStatus = detail.status;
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
    const price = Number(this.patchPrice);
    if (!Number.isFinite(price) || price <= 0) {
      this.patchError.set('Price must be a positive number.');
      return;
    }
    this.patchLoading.set(true);
    this.patchError.set(null);
    this.assetApi.patchAsset(id, { assetPrice: price, status: this.patchStatus }).subscribe({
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

  statusClass(status: AssetStatus): string {
    if (status === 'ACTIVE') return 'pt-badge pt-badge-active';
    if (status === 'DELISTED') return 'pt-badge pt-badge-archived';
    return 'pt-badge pt-badge-inactive';
  }
}
