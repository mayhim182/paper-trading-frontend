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
            <ul class="app-credit-names" [class.is-inline]="variant() === 'login'">
              @for (name of credit.developers; track name; let last = $last) {
                <li>
                  <span class="app-credit-name">{{ name }}</span>
                  @if (variant() === 'login' && !last) {
                    <span class="app-credit-sep" aria-hidden="true">·</span>
                  }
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

    .app-credit-names.is-inline {
      flex-flow: row wrap;
      justify-content: center;
      align-items: center;
      gap: 0;
    }

    .app-credit-names li {
      display: flex;
      align-items: center;
      gap: 0.35rem;
    }

    .app-credit-names.is-inline li {
      display: inline-flex;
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
      margin-top: 1rem;
      padding-top: 0.85rem;
      border-top: 1px solid rgb(255 255 255 / 8%);
      color: #64748b;
    }

    .app-credit--sidebar .app-credit-label {
      color: #64748b;
    }

    .app-credit--sidebar .app-credit-name {
      color: #cbd5e1;
      font-weight: 500;
    }

    .app-credit--sidebar a {
      color: #cbd5e1;
    }

    .app-credit--login {
      margin-top: 1.5rem;
      max-width: 22rem;
      margin-left: auto;
      margin-right: auto;
      text-align: center;
      color: var(--pt-text-muted);
    }

    .app-credit--login .app-credit-team {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .app-credit--login .app-credit-label {
      color: var(--pt-text-muted);
    }

    .app-credit--login .app-credit-name {
      color: var(--pt-text);
    }

    .app-credit--login a {
      color: var(--pt-primary);
    }
  `,
})
export class AppCreditComponent {
  readonly variant = input<'sidebar' | 'login'>('sidebar');
  readonly credit = appCreditConfig;
  readonly year = new Date().getFullYear();
}
