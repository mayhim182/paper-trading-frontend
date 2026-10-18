import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Asset } from '../../core/models/asset.model';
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
  namesInput = 'RELIANCE\nTCS\nINFY';
  loading = signal(false);
  message = signal<string | null>(null);

  ngOnInit(): void {
    this.reload();
  }

  reload(): void {
    this.assetApi.listAssets().subscribe({ next: (a) => this.assets.set(a) });
  }

  sync(): void {
    const names = this.namesInput
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!names.length) return;
    this.loading.set(true);
    this.assetApi.syncAssets({ assetNames: names }).subscribe({
      next: () => {
        this.loading.set(false);
        this.message.set(`Synced ${names.length} symbol(s).`);
        this.reload();
      },
      error: () => {
        this.loading.set(false);
        this.message.set('Sync failed.');
      },
    });
  }
}
