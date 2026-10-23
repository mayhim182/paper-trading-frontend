import { Component, inject, OnInit, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserSummary } from '../../core/models/user.model';
import { UserService } from '../../core/services/user.service';

export interface PurseCatalogStats {
  totalElements: number;
  onPage: number;
  activeOnPage: number;
  page: number;
  totalPages: number;
}

@Component({
  selector: 'app-purse-catalog',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './purse-catalog.component.html',
  styleUrl: './purse-catalog.component.scss',
})
export class PurseCatalogComponent implements OnInit {
  private readonly usersApi = inject(UserService);

  readonly statsChange = output<PurseCatalogStats>();

  loading = signal(true);
  errorMessage = signal<string | null>(null);
  users = signal<UserSummary[]>([]);
  page = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);
  readonly pageSize = 20;

  ngOnInit(): void {
    this.load(0);
  }

  load(page: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.usersApi.listUsers(page, this.pageSize).subscribe({
      next: (res) => {
        this.users.set(res.content);
        this.page.set(res.page);
        this.totalPages.set(res.totalPages);
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
        this.emitStats();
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

  displayName(u: UserSummary): string {
    const parts = [u.firstName, u.lastName].filter((p) => p?.trim());
    return parts.length ? parts.join(' ') : u.username;
  }

  initials(u: UserSummary): string {
    const f = u.firstName?.trim()?.[0] ?? '';
    const l = u.lastName?.trim()?.[0] ?? '';
    if (f || l) return `${f}${l}`.toUpperCase();
    return u.username.slice(0, 2).toUpperCase();
  }

  avatarTone(userId: number): string {
    const tones = ['avatar-tone-a', 'avatar-tone-b', 'avatar-tone-c', 'avatar-tone-d', 'avatar-tone-e'];
    return tones[userId % tones.length];
  }

  private emitStats(): void {
    const users = this.users();
    this.statsChange.emit({
      totalElements: this.totalElements(),
      onPage: users.length,
      activeOnPage: users.filter((u) => u.status === 'active').length,
      page: this.page(),
      totalPages: this.totalPages(),
    });
  }
}
