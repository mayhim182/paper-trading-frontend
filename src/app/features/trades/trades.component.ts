import { Component, signal } from '@angular/core';
import { featureFlags } from '../../core/config/feature-flags.config';
import { TradeCatalogComponent, TradeCatalogStats } from './trade-catalog.component';
import { TradeImportHistoryComponent } from './trade-import-history.component';
import { TradeImportComponent } from './trade-import.component';

type TradesTab = 'catalog' | 'import' | 'history';

@Component({
  selector: 'app-trades',
  standalone: true,
  imports: [TradeCatalogComponent, TradeImportComponent, TradeImportHistoryComponent],
  templateUrl: './trades.component.html',
  styleUrl: './trades.component.scss',
})
export class TradesComponent {
  readonly bulkImportEnabled = featureFlags.tradesBulkImport;

  activeTab = signal<TradesTab>('catalog');
  historyFocusImportId = signal<string | null>(null);
  catalogStats = signal<TradeCatalogStats | null>(null);

  setTab(tab: TradesTab): void {
    if (!this.bulkImportEnabled && (tab === 'import' || tab === 'history')) {
      tab = 'catalog';
    }
    this.activeTab.set(tab);
    if (tab !== 'history') {
      this.historyFocusImportId.set(null);
    }
    if (tab !== 'catalog') {
      this.catalogStats.set(null);
    }
  }

  onCatalogStats(stats: TradeCatalogStats): void {
    this.catalogStats.set(stats);
  }

  onImportFinished(importId: string): void {
    this.historyFocusImportId.set(importId);
  }
}
