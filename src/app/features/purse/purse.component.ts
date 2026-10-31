import { Component, signal } from '@angular/core';
import { featureFlags } from '../../core/config/feature-flags.config';
import { PurseCatalogComponent, PurseCatalogStats } from './purse-catalog.component';
import { PurseImportHistoryComponent } from './purse-import-history.component';
import { PurseImportComponent } from './purse-import.component';

type PurseTab = 'catalog' | 'import' | 'history';

@Component({
  selector: 'app-purse',
  standalone: true,
  imports: [PurseCatalogComponent, PurseImportComponent, PurseImportHistoryComponent],
  templateUrl: './purse.component.html',
  styleUrl: './purse.component.scss',
})
export class PurseComponent {
  readonly bulkImportEnabled = featureFlags.purseBulkImport;

  activeTab = signal<PurseTab>('catalog');
  historyFocusImportId = signal<string | null>(null);
  catalogStats = signal<PurseCatalogStats | null>(null);

  setTab(tab: PurseTab): void {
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

  onCatalogStats(stats: PurseCatalogStats): void {
    this.catalogStats.set(stats);
  }

  onImportFinished(importId: string): void {
    this.historyFocusImportId.set(importId);
  }
}
