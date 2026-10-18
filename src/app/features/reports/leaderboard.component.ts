import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LeaderboardEntry } from '../../core/models/report.model';
import { ReportService } from '../../core/services/report.service';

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

  ngOnInit(): void {
    this.reportApi.leaderboard(0, 50).subscribe({
      next: (res) => {
        this.entries.set(res.content);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
