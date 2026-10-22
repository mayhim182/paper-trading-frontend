import { Component, signal } from '@angular/core';
import { TradeCatalogComponent } from './trade-catalog.component';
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
  activeTab = signal<TradesTab>('catalog');
  historyFocusImportId = signal<string | null>(null);

  setTab(tab: TradesTab): void {
    this.activeTab.set(tab);
    if (tab !== 'history') {
      this.historyFocusImportId.set(null);
    }
  }

  onImportFinished(importId: string): void {
    this.historyFocusImportId.set(importId);
  }
}
