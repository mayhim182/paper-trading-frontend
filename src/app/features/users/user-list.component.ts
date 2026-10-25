import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  UserListFilter,
  UserListSort,
  UserRole,
  UserSummary,
} from '../../core/models/user.model';
import { UserService } from '../../core/services/user.service';
import { PtSelectComponent } from '../../core/components/pt-select.component';
import {
  ACCOUNT_STATUS_FILTER_OPTIONS,
  sortPresetSelectOptions,
} from '../../core/components/pt-select-options';

interface FilterChip {
  key: string;
  label: string;
}

interface SortPreset {
  id: string;
  label: string;
  field: UserListSort['field'] | '';
  direction: 'asc' | 'desc';
}

const QUICK_SEARCH_CHIP_KEY = 'quick-name';
const QUICK_SEARCH_DEBOUNCE_MS = 400;

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [RouterLink, FormsModule, PtSelectComponent],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.scss',
})
export class UserListComponent implements OnInit, OnDestroy {
  private readonly usersApi = inject(UserService);
  private quickSearchDebounceTimer: ReturnType<typeof setTimeout> | null = null;

  loading = signal(true);
  errorMessage = signal<string | null>(null);
  users = signal<UserSummary[]>([]);
  page = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);
  readonly pageSize = 20;

  activeFilters = signal<UserListFilter[]>([]);
  activeSorts = signal<UserListSort[]>([]);
  filterChips = signal<FilterChip[]>([]);

  quickSearch = '';
  filterStatus = '';
  sortPresetId = 'default';

  readonly statusFilterOptions = ACCOUNT_STATUS_FILTER_OPTIONS;

  readonly sortPresets: SortPreset[] = [
    { id: 'default', label: 'Registration (default)', field: '', direction: 'asc' },
    { id: 'username-asc', label: 'Username A → Z', field: 'username', direction: 'asc' },
    { id: 'username-desc', label: 'Username Z → A', field: 'username', direction: 'desc' },
    { id: 'firstName-asc', label: 'First name A → Z', field: 'firstName', direction: 'asc' },
    { id: 'lastName-asc', label: 'Last name A → Z', field: 'lastName', direction: 'asc' },
    { id: 'created-desc', label: 'Newest accounts', field: 'createdAt', direction: 'desc' },
    { id: 'created-asc', label: 'Oldest accounts', field: 'createdAt', direction: 'asc' },
    { id: 'status-asc', label: 'Status A → Z', field: 'status', direction: 'asc' },
  ];

  ngOnInit(): void {
    this.applyListQuery();
  }

  ngOnDestroy(): void {
    this.cancelQuickSearchDebounce();
  }

  onQuickSearchInput(): void {
    this.cancelQuickSearchDebounce();
    this.quickSearchDebounceTimer = setTimeout(() => {
      this.quickSearchDebounceTimer = null;
      this.applyListQuery();
    }, QUICK_SEARCH_DEBOUNCE_MS);
  }

  onSortChange(): void {
    if (!this.loading()) {
      this.applyListQuery();
    }
  }

  onStatusFilterChange(): void {
    this.applyListQuery();
  }

  sortSelectOptions(): ReturnType<typeof sortPresetSelectOptions> {
    return sortPresetSelectOptions(this.sortPresets);
  }

  applyListQuery(): void {
    this.cancelQuickSearchDebounce();
    const filters: UserListFilter[] = [];
    const chips: FilterChip[] = [];

    const quickName = this.quickSearch.trim();
    if (quickName) {
      filters.push({ field: 'firstName', operator: 'contains', value: quickName });
      chips.push({
        key: QUICK_SEARCH_CHIP_KEY,
        label: `Name contains “${quickName}”`,
      });
    }

    if (this.filterStatus) {
      filters.push({ field: 'status', operator: 'eq', value: this.filterStatus });
      chips.push({
        key: 'status',
        label: `Status is ${this.filterStatus}`,
      });
    }

    const preset = this.sortPresets.find((p) => p.id === this.sortPresetId) ?? this.sortPresets[0];
    const sorts: UserListSort[] = [];
    if (preset.field) {
      sorts.push({ field: preset.field, direction: preset.direction });
    }

    this.activeFilters.set(filters);
    this.activeSorts.set(sorts);
    this.filterChips.set(chips);
    this.load(0);
  }

  removeChip(key: string): void {
    if (key === QUICK_SEARCH_CHIP_KEY) {
      this.quickSearch = '';
    } else if (key === 'status') {
      this.filterStatus = '';
    }
    this.applyListQuery();
  }

  clearFilters(): void {
    this.quickSearch = '';
    this.filterStatus = '';
    this.applyListQuery();
  }

  load(page: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.usersApi
      .listUsers({
        page,
        size: this.pageSize,
        filters: this.activeFilters(),
        sorts: this.activeSorts(),
      })
      .subscribe({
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

  roleClass(role: UserRole): string {
    if (role === 'ADMIN') return 'role-pill role-admin';
    return 'role-pill role-user';
  }

  activeOnPage(): number {
    return this.users().filter((u) => u.status === 'active').length;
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

  private cancelQuickSearchDebounce(): void {
    if (this.quickSearchDebounceTimer != null) {
      clearTimeout(this.quickSearchDebounceTimer);
      this.quickSearchDebounceTimer = null;
    }
  }
}
