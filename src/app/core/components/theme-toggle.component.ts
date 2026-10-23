import { Component, inject, input } from '@angular/core';
import { ThemeService } from '../services/theme.service';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  template: `
    <button
      type="button"
      class="pt-theme-toggle"
      [class.pt-theme-toggle--compact]="compact()"
      (click)="theme.toggle()"
      [attr.aria-pressed]="theme.mode() === 'dark'"
      [attr.aria-label]="theme.mode() === 'light' ? 'Switch to dark theme' : 'Switch to light theme'"
    >
      <span class="pt-theme-toggle-icon" aria-hidden="true">{{ theme.mode() === 'light' ? '☾' : '☀' }}</span>
      @if (!compact()) {
        <span class="pt-theme-toggle-label">{{ theme.mode() === 'light' ? 'Dark mode' : 'Light mode' }}</span>
      }
    </button>
  `,
  styles: `
    .pt-theme-toggle {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.45rem;
      width: 100%;
      padding: 0.5rem 0.75rem;
      border: 1px solid var(--pt-theme-toggle-border, var(--pt-border));
      border-radius: 8px;
      background: var(--pt-theme-toggle-bg, var(--pt-surface));
      font-family: inherit;
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--pt-theme-toggle-text, var(--pt-text));
      cursor: pointer;
      transition:
        background 0.15s ease,
        border-color 0.15s ease;
    }

    .pt-theme-toggle:hover {
      border-color: var(--pt-primary);
      background: var(--pt-accent-soft);
    }

    .pt-theme-toggle--compact {
      width: auto;
      padding: 0.45rem 0.55rem;
    }

    .pt-theme-toggle-icon {
      font-size: 1rem;
      line-height: 1;
    }
  `,
})
export class ThemeToggleComponent {
  readonly compact = input(false);
  protected readonly theme = inject(ThemeService);
}
