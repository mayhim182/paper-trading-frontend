import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserSummary } from '../../core/models/user.model';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-purse-catalog',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './purse-catalog.component.html',
  styleUrl: './purse-catalog.component.scss',
})
export class PurseCatalogComponent implements OnInit {
  private readonly usersApi = inject(UserService);

  loading = signal(true);
  errorMessage = signal<string | null>(null);
  users = signal<UserSummary[]>([]);
  page = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);

  ngOnInit(): void {
    this.load(0);
  }

  load(page: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.usersApi.listUsers(page, 20).subscribe({
      next: (res) => {
        this.users.set(res.content);
        this.page.set(res.page);
        this.totalPages.set(res.totalPages);
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Could not load users.');
      },
    });
  }

  statusClass(status: string | null): string {
    if (status === 'active') return 'pt-badge pt-badge-active';
    if (status === 'archived') return 'pt-badge pt-badge-archived';
    return 'pt-badge pt-badge-inactive';
  }
}
