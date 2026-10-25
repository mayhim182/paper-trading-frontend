import {
  Component,
  ElementRef,
  forwardRef,
  HostListener,
  inject,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export type PtSelectTone = 'default' | 'buy' | 'sell' | 'cash-in' | 'cash-out';

export interface PtSelectOption {
  value: string | number;
  label: string;
  hint?: string;
  tone?: PtSelectTone;
}

@Component({
  selector: 'app-pt-select',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PtSelectComponent),
      multi: true,
    },
  ],
  template: `
    <div
      class="pt-select"
      [class.pt-select--open]="open()"
      [class.pt-select--catalog]="variant() === 'catalog'"
      [class.pt-select--toolbar]="variant() === 'toolbar'"
      [class.pt-select--disabled]="isDisabled()"
      [class.pt-select--tone-buy]="activeTone() === 'buy'"
      [class.pt-select--tone-sell]="activeTone() === 'sell'"
      [class.pt-select--tone-cash-in]="activeTone() === 'cash-in'"
      [class.pt-select--tone-cash-out]="activeTone() === 'cash-out'"
    >
      <button
        type="button"
        class="pt-select-trigger"
        [disabled]="isDisabled()"
        [attr.aria-expanded]="open()"
        aria-haspopup="listbox"
        (click)="toggle($event)"
      >
        @if (variant() === 'catalog') {
          <span class="pt-select-trigger-icon" aria-hidden="true">◆</span>
        }
        <span class="pt-select-trigger-text">
          @if (selectedOption(); as opt) {
            <span class="pt-select-trigger-label">{{ opt.label }}</span>
            @if (opt.hint) {
              <span class="pt-select-trigger-hint">{{ opt.hint }}</span>
            }
          } @else {
            <span class="pt-select-trigger-placeholder">{{ placeholder() }}</span>
          }
        </span>
        <span class="pt-select-chevron" aria-hidden="true"></span>
      </button>

      @if (open()) {
        <ul class="pt-select-menu" role="listbox">
          @for (opt of options(); track opt.value) {
            <li role="presentation">
              <button
                type="button"
                class="pt-select-option"
                role="option"
                [class.is-selected]="isSelected(opt)"
                [class.pt-select-option--buy]="opt.tone === 'buy'"
                [class.pt-select-option--sell]="opt.tone === 'sell'"
                [class.pt-select-option--cash-in]="opt.tone === 'cash-in'"
                [class.pt-select-option--cash-out]="opt.tone === 'cash-out'"
                [attr.aria-selected]="isSelected(opt)"
                (click)="choose(opt, $event)"
              >
                <span class="pt-select-option-body">
                  <span class="pt-select-option-label">{{ opt.label }}</span>
                  @if (opt.hint) {
                    <span class="pt-select-option-hint">{{ opt.hint }}</span>
                  }
                </span>
                @if (isSelected(opt)) {
                  <span class="pt-select-option-check" aria-hidden="true">✓</span>
                }
              </button>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class PtSelectComponent implements ControlValueAccessor {
  private readonly host = inject(ElementRef<HTMLElement>);

  readonly options = input.required<PtSelectOption[]>();
  readonly placeholder = input('Select…');
  readonly variant = input<'default' | 'catalog' | 'toolbar'>('default');
  readonly disabled = input(false);

  open = signal(false);
  private innerValue: string | number | null = null;
  private cvaDisabled = false;

  private onChange: (value: string | number | null) => void = () => {};
  private onTouched: () => void = () => {};

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.open()) return;
    const target = event.target as Node | null;
    if (target && this.host.nativeElement.contains(target)) return;
    this.close();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.close();
  }

  isDisabled(): boolean {
    return this.disabled() || this.cvaDisabled;
  }

  selectedOption(): PtSelectOption | null {
    if (this.innerValue === null || this.innerValue === undefined) {
      return null;
    }
    return this.options().find((o) => this.valuesEqual(o.value, this.innerValue)) ?? null;
  }

  activeTone(): PtSelectTone | null {
    return this.selectedOption()?.tone ?? null;
  }

  isSelected(opt: PtSelectOption): boolean {
    return this.valuesEqual(opt.value, this.innerValue);
  }

  toggle(event: MouseEvent): void {
    event.stopPropagation();
    if (this.isDisabled()) return;
    this.open.update((v) => !v);
    if (!this.open()) {
      this.onTouched();
    }
  }

  choose(opt: PtSelectOption, event: MouseEvent): void {
    event.stopPropagation();
    this.innerValue = opt.value;
    this.onChange(opt.value);
    this.onTouched();
    this.close();
  }

  writeValue(value: string | number | null): void {
    this.innerValue = value;
  }

  registerOnChange(fn: (value: string | number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled = isDisabled;
  }

  private close(): void {
    this.open.set(false);
  }

  private valuesEqual(a: string | number | null, b: string | number | null): boolean {
    if (a === b) return true;
    if (a == null || b == null) return false;
    return String(a) === String(b);
  }
}
