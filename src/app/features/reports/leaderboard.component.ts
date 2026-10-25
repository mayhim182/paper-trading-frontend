import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LeaderboardEntry } from '../../core/models/report.model';
import { ReportService } from '../../core/services/report.service';
import { CATALOG_SORT_FIXED_BALANCE_DESC } from '../../core/utils/catalog-sort.util';

@Component({
  selector: 'app-leaderboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './leaderboard.component.html',
  styleUrl: './leaderboard.component.scss',
})
export class LeaderboardComponent implements OnInit {
  private readonly reportApi = inject(ReportService);

  entries = signal<LeaderboardEntry[]>([]);
  loading = signal(true);
  errorMessage = signal<string | null>(null);
  page = signal(0);
  totalElements = signal(0);
  totalPages = signal(0);
  readonly pageSize = 20;
  readonly fixedSortLabel = CATALOG_SORT_FIXED_BALANCE_DESC;

  ngOnInit(): void {
    this.load(0);
  }

  load(page: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.reportApi.leaderboard(page, this.pageSize).subscribe({
      next: (res) => {
        this.entries.set(res.content);
        this.page.set(res.page);
        this.totalElements.set(res.totalElements);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Could not load leaderboard.');
      },
    });
  }

  formatMoney(value: string): string {
    const n = Number(value);
    if (!Number.isFinite(n)) return value;
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);
  }

  initials(username: string): string {
    const trimmed = username.trim();
    if (trimmed.length >= 2) return trimmed.slice(0, 2).toUpperCase();
    return trimmed.toUpperCase() || '?';
  }

  avatarTone(userId: number): string {
    const tones = ['avatar-tone-a', 'avatar-tone-b', 'avatar-tone-c', 'avatar-tone-d', 'avatar-tone-e'];
    return tones[userId % tones.length];
  }

  rankBadgeClass(index: number): string {
    if (index === 0) return 'rank-gold';
    if (index === 1) return 'rank-silver';
    return 'rank-bronze';
  }

  rowClass(index: number): string {
    if (index === 0) return 'row-top row-top-1';
    if (index === 1) return 'row-top row-top-2';
    if (index === 2) return 'row-top row-top-3';
    return '';
  }
}
