import { LowerCasePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PtDatetimeComponent } from '../../core/components/pt-datetime.component';
import { PtSelectComponent } from '../../core/components/pt-select.component';
import { LeaderboardEntry, LeaderboardMetric } from '../../core/models/report.model';
import { ReportService } from '../../core/services/report.service';
import {
  datetimeLocalToIsoInstant,
  formatDatetimeLocalDisplay,
  isoInstantToDatetimeLocal,
  nowDatetimeLocal,
  toDatetimeLocalValue,
} from '../../core/utils/datetime-local.util';
import { realisedPnlClass, realisedPnlLabel } from '../../core/utils/realised-pnl.util';
import {
  leaderboardMetricMeta,
  leaderboardMetricSelectOptions,
  leaderboardTieBreakerLead,
  leaderboardTieBreakerSteps,
  LeaderboardMetricMeta,
} from './leaderboard.ui';

function defaultFromDatetimeLocal(): string {
  const date = new Date();
  date.setDate(date.getDate() - 30);
  date.setHours(0, 0, 0, 0);
  return toDatetimeLocalValue(date);
}

@Component({
  selector: 'app-leaderboard',
  standalone: true,
  imports: [RouterLink, FormsModule, LowerCasePipe, PtSelectComponent, PtDatetimeComponent],
  templateUrl: './leaderboard.component.html',
  styleUrl: './leaderboard.component.scss',
})
export class LeaderboardComponent implements OnInit {
  private readonly reportApi = inject(ReportService);

  entries = signal<LeaderboardEntry[]>([]);
  /** First page slice; kept while paginating so the hero top three stay correct. */
  heroTopThree = signal<LeaderboardEntry[]>([]);
  loading = signal(true);
  errorMessage = signal<string | null>(null);
  page = signal(0);
  totalElements = signal(0);
  totalPages = signal(0);
  activeMetric = signal<LeaderboardMetric>('realisedProfit');
  activeFromIso = signal<string | null>(null);
  activeToIso = signal<string | null>(null);

  readonly pageSize = 20;
  readonly metricSelectOptions = leaderboardMetricSelectOptions();

  metric: LeaderboardMetric = 'realisedProfit';
  fromLocal = defaultFromDatetimeLocal();
  toLocal = nowDatetimeLocal();

  readonly metricMeta = computed(() => leaderboardMetricMeta(this.activeMetric()));
  readonly tieBreakerLead = computed(() => leaderboardTieBreakerLead(this.activeMetric()));
  readonly tieBreakerSteps = computed(() => leaderboardTieBreakerSteps(this.activeMetric()));

  realisedPnlLabel = realisedPnlLabel;
  realisedPnlClass = realisedPnlClass;

  ngOnInit(): void {
    this.applyAndLoad();
  }

  applyAndLoad(): void {
    const fromIso = datetimeLocalToIsoInstant(this.fromLocal);
    const toIso = datetimeLocalToIsoInstant(this.toLocal);
    if (!fromIso || !toIso) {
      this.errorMessage.set('Enter valid start and end dates.');
      return;
    }
    if (new Date(fromIso).getTime() > new Date(toIso).getTime()) {
      this.errorMessage.set('Start must be before end.');
      return;
    }
    this.errorMessage.set(null);
    this.activeMetric.set(this.metric);
    this.activeFromIso.set(fromIso);
    this.activeToIso.set(toIso);
    this.load(0);
  }

  load(page: number): void {
    const fromIso = this.activeFromIso();
    const toIso = this.activeToIso();
    if (!fromIso || !toIso) {
      this.applyAndLoad();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);
    if (page === 0) {
      this.heroTopThree.set([]);
    }
    this.reportApi.leaderboard(this.activeMetric(), fromIso, toIso, page, this.pageSize).subscribe({
      next: (res) => {
        this.entries.set(res.content);
        this.page.set(res.page);
        this.totalElements.set(res.totalElements);
        this.totalPages.set(res.totalPages);
        this.activeMetric.set(res.metric);
        this.activeFromIso.set(res.from);
        this.activeToIso.set(res.to);
        if (res.page === 0) {
          this.heroTopThree.set(res.content.slice(0, 3));
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.message ?? 'Could not load leaderboard.');
      },
    });
  }

  formatMoney(value: string | number): string {
    const n = Number(value);
    if (!Number.isFinite(n)) return String(value);
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);
  }

  formatMetricValue(value: string | number, meta: LeaderboardMetricMeta): string {
    if (meta.id === 'realisedProfit') {
      return realisedPnlLabel(value, 'SELL');
    }
    return `₹${this.formatMoney(value)}`;
  }

  metricValueClass(value: string | number, meta: LeaderboardMetricMeta): string {
    if (meta.id === 'realisedProfit') {
      return realisedPnlClass(value, 'SELL');
    }
    return 'balance-cell';
  }

  /** Full range with local date and time (results summary). */
  formatActiveRange(): string {
    const from = this.activeFromIso();
    const to = this.activeToIso();
    if (!from || !to) {
      return '—';
    }
    const fromLabel = formatDatetimeLocalDisplay(isoInstantToDatetimeLocal(from), '—');
    const toLabel = formatDatetimeLocalDisplay(isoInstantToDatetimeLocal(to), '—');
    return `${fromLabel} – ${toLabel}`;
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

  rankBadgeClass(rank: number): string {
    if (rank === 1) return 'rank-gold';
    if (rank === 2) return 'rank-silver';
    return 'rank-bronze';
  }

  rowClass(rank: number): string {
    if (rank === 1) return 'row-top row-top-1';
    if (rank === 2) return 'row-top row-top-2';
    if (rank === 3) return 'row-top row-top-3';
    return '';
  }

  /** Podium layout: second, first, third (visual center emphasis). */
  spotlightPodiumSlots(): (LeaderboardEntry | undefined)[] {
    const top = this.heroTopThree();
    return [top[1], top[0], top[2]];
  }
}
