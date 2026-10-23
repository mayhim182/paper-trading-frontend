import { Component, input } from '@angular/core';
import { appCreditConfig } from '../config/app-credit.config';

@Component({
  selector: 'app-credit',
  standalone: true,
  template: `
    @if (credit.enabled) {
      <footer class="app-credit" [class]="'app-credit--' + variant()">
        <p class="app-credit-copy">© {{ year }} {{ credit.productName }}</p>

        @if (credit.developers.length) {
          <div class="app-credit-team">
            <span class="app-credit-label">{{ credit.developerLabel }}</span>
            <ul class="app-credit-names">
              @for (name of credit.developers; track name) {
                <li>
                  <span class="app-credit-name">{{ name }}</span>
                </li>
              }
            </ul>
          </div>
        }

        @if (credit.contactEmail || credit.contactUrl) {
          <p class="app-credit-contact">
            @if (credit.contactEmail) {
              <a [href]="'mailto:' + credit.contactEmail">{{ credit.contactEmail }}</a>
            }
            @if (credit.contactEmail && credit.contactUrl) {
              <span class="app-credit-sep" aria-hidden="true">·</span>
            }
            @if (credit.contactUrl) {
              <a [href]="credit.contactUrl" target="_blank" rel="noopener noreferrer">
                {{ credit.contactUrlLabel ?? 'Contact' }}
              </a>
            }
          </p>
        }
      </footer>
    }
  `,
  styles: `
    .app-credit {
      margin: 0;
      font-size: 0.72rem;
      line-height: 1.4;
    }

    .app-credit-copy {
      margin: 0;
    }

    .app-credit-team {
      margin-top: 0.55rem;
    }

    .app-credit-label {
      display: block;
      margin-bottom: 0.3rem;
      font-size: 0.62rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }

    .app-credit-names {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.15rem;
    }

    .app-credit-names li {
      display: flex;
      align-items: center;
    }

    .app-credit-name {
      font-weight: 600;
      font-size: 0.75rem;
    }

    .app-credit-contact {
      margin: 0.45rem 0 0;
    }

    .app-credit a {
      color: inherit;
      text-decoration: underline;
      text-underline-offset: 2px;
    }

    .app-credit a:hover {
      text-decoration-thickness: 2px;
    }

    .app-credit-sep {
      opacity: 0.55;
      font-weight: 400;
      user-select: none;
    }

    .app-credit--sidebar {
      margin-top: 0.25rem;
      padding-top: 0.85rem;
      border-top: 1px solid var(--pt-sidebar-divider);
      color: var(--pt-sidebar-credit-fg);
    }

    .app-credit--sidebar .app-credit-label {
      color: var(--pt-sidebar-credit-fg);
    }

    .app-credit--sidebar .app-credit-name {
      color: var(--pt-sidebar-credit-name);
      font-weight: 500;
    }

    .app-credit--sidebar a {
      color: var(--pt-sidebar-credit-name);
    }

    .app-credit--login {
      margin-top: 1.35rem;
      padding: 1rem 0 0;
      text-align: center;
      border-top: 1px solid var(--pt-border);
    }

    .app-credit--login .app-credit-copy {
      color: var(--pt-text-muted);
      font-size: 0.7rem;
    }

    .app-credit--login .app-credit-team {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-top: 0.45rem;
    }

    .app-credit--login .app-credit-label {
      color: var(--pt-text-muted);
    }

    .app-credit--login .app-credit-names {
      align-items: center;
    }

    .app-credit--login .app-credit-name {
      color: var(--pt-text);
      font-weight: 500;
      font-size: 0.74rem;
    }

    .app-credit--login .app-credit-contact {
      color: var(--pt-text-muted);
    }

    .app-credit--login a {
      color: var(--pt-primary);
    }

    @media (min-width: 900px) {
      :host-context(.login-card) .app-credit--login {
        text-align: left;
        align-items: flex-start;
      }

      :host-context(.login-card) .app-credit--login .app-credit-team {
        align-items: flex-start;
      }

      :host-context(.login-card) .app-credit--login .app-credit-names {
        align-items: flex-start;
      }
    }
  `,
})
export class AppCreditComponent {
  readonly variant = input<'sidebar' | 'login'>('sidebar');
  readonly credit = appCreditConfig;
  readonly year = new Date().getFullYear();
}
