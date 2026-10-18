import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  PurseSummaryResponse,
  PurseTransactionResponse,
} from '../../core/models/purse.model';
import { PurseService } from '../../core/services/purse.service';

@Component({
  selector: 'app-user-purse-detail',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './user-purse-detail.component.html',
  styleUrl: './user-purse-detail.component.scss',
})
export class UserPurseDetailComponent implements OnInit {
  private readonly purse = inject(PurseService);
  private readonly route = inject(ActivatedRoute);

  userId = signal<number | null>(null);
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  summary = signal<PurseSummaryResponse | null>(null);
  transactions = signal<PurseTransactionResponse[]>([]);

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('userId'));
      if (!Number.isFinite(id) || id <= 0) {
        this.errorMessage.set('Invalid user ID in URL.');
        return;
      }
      this.userId.set(id);
      this.load(id);
    });
  }

  refresh(): void {
    const id = this.userId();
    if (id) {
      this.load(id);
    }
  }

  private load(userId: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.summary.set(null);
    this.transactions.set([]);

    this.purse.loadPurseView(userId).subscribe({
      next: ({ summary, transactions }) => {
        this.summary.set(summary);
        this.transactions.set(transactions);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Could not load purse for this user.');
      },
    });
  }
}
