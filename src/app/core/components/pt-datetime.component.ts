import {
  Component,
  ElementRef,
  forwardRef,
  HostListener,
  inject,
  input,
  OnDestroy,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  formatDatetimeLocalDisplay,
  parseDatetimeLocal,
  toDatetimeLocalValue,
} from '../utils/datetime-local.util';

interface CalendarCell {
  key: string;
  day: number;
  inMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  year: number;
  month: number;
}

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

@Component({
  selector: 'app-pt-datetime',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PtDatetimeComponent),
      multi: true,
    },
  ],
  template: `
    <div
      class="pt-datetime"
      [class.pt-datetime--open]="open()"
      [class.pt-datetime--flip]="openUp()"
      [class.pt-datetime--disabled]="isDisabled()"
    >
      <button
        type="button"
        class="pt-datetime-trigger"
        [disabled]="isDisabled()"
        [attr.aria-expanded]="open()"
        aria-haspopup="dialog"
        (click)="toggle($event)"
      >
        <span class="pt-datetime-trigger-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M3 10h18M8 3v4M16 3v4" />
          </svg>
        </span>
        <span class="pt-datetime-trigger-text">
          @if (hasValue()) {
            <span class="pt-datetime-trigger-label">{{ displayLabel() }}</span>
            <span class="pt-datetime-trigger-hint">Local time</span>
          } @else {
            <span class="pt-datetime-trigger-placeholder">{{ placeholder() }}</span>
          }
        </span>
        <span class="pt-datetime-chevron" aria-hidden="true"></span>
      </button>

      @if (open()) {
        <div class="pt-datetime-panel" role="dialog" aria-label="Choose date and time">
          <header class="pt-datetime-head">
            <div class="pt-datetime-head-month">
              <button type="button" class="pt-datetime-nav" aria-label="Previous month" (click)="prevMonth($event)">
                ‹
              </button>
              <span class="pt-datetime-month">{{ monthTitle() }}</span>
              <button type="button" class="pt-datetime-nav" aria-label="Next month" (click)="nextMonth($event)">
                ›
              </button>
            </div>
            <div class="pt-datetime-time pt-datetime-time--head">
              <span class="pt-datetime-time-label">Time</span>
              <div class="pt-datetime-time-fields">
                <label class="pt-datetime-time-field">
                  <span class="sr-only">Hour</span>
                  <input
                    type="number"
                    class="pt-datetime-time-input"
                    min="0"
                    max="23"
                    [value]="hour()"
                    (input)="onHourInput($event)"
                  />
                </label>
                <span class="pt-datetime-time-sep">:</span>
                <label class="pt-datetime-time-field">
                  <span class="sr-only">Minute</span>
                  <input
                    type="number"
                    class="pt-datetime-time-input"
                    min="0"
                    max="59"
                    [value]="minute()"
                    (input)="onMinuteInput($event)"
                  />
                </label>
              </div>
            </div>
          </header>

          <div class="pt-datetime-body">
            <div class="pt-datetime-weekdays" aria-hidden="true">
              @for (label of weekdayLabels; track label) {
                <span>{{ label }}</span>
              }
            </div>

            <div class="pt-datetime-grid">
              @for (cell of calendarCells(); track cell.key) {
                <button
                  type="button"
                  class="pt-datetime-day"
                  [class.is-other-month]="!cell.inMonth"
                  [class.is-today]="cell.isToday"
                  [class.is-selected]="cell.isSelected"
                  (click)="selectDay(cell, $event)"
                >
                  {{ cell.day }}
                </button>
              }
            </div>
          </div>

          <footer class="pt-datetime-footer">
            <button type="button" class="pt-datetime-ghost" (click)="setNow($event)">Now</button>
            <button type="button" class="pt-datetime-primary" (click)="done($event)">Done</button>
          </footer>
        </div>
      }
    </div>
  `,
})
export class PtDatetimeComponent implements ControlValueAccessor, OnDestroy {
  private static activePicker: PtDatetimeComponent | null = null;

  private readonly host = inject(ElementRef<HTMLElement>);

  readonly placeholder = input('Select date & time');
  readonly disabled = input(false);

  readonly weekdayLabels = WEEKDAY_LABELS;

  open = signal(false);
  openUp = signal(false);
  viewYear = signal(new Date().getFullYear());
  viewMonth = signal(new Date().getMonth());
  hour = signal(0);
  minute = signal(0);
  selectedYear = signal<number | null>(null);
  selectedMonth = signal<number | null>(null);
  selectedDay = signal<number | null>(null);

  private innerValue = '';
  private cvaDisabled = false;

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.open()) return;
    const target = event.target as Node | null;
    if (target && this.host.nativeElement.contains(target)) return;
    this.closePanel(true);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closePanel(true);
  }

  isDisabled(): boolean {
    return this.disabled() || this.cvaDisabled;
  }

  hasValue(): boolean {
    return Boolean(this.innerValue.trim());
  }

  displayLabel(): string {
    return formatDatetimeLocalDisplay(this.innerValue, this.placeholder());
  }

  monthTitle(): string {
    const date = new Date(this.viewYear(), this.viewMonth(), 1);
    return date.toLocaleString('en-IN', { month: 'short', year: 'numeric' });
  }

  calendarCells(): CalendarCell[] {
    const year = this.viewYear();
    const month = this.viewMonth();
    const first = new Date(year, month, 1);
    let startOffset = first.getDay() - 1;
    if (startOffset < 0) {
      startOffset = 6;
    }
    const start = new Date(year, month, 1 - startOffset);

    const selY = this.selectedYear();
    const selM = this.selectedMonth();
    const selD = this.selectedDay();
    const today = new Date();
    const cells: CalendarCell[] = [];
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const weekCount = Math.ceil((startOffset + daysInMonth) / 7);
    const cellCount = weekCount * 7;

    for (let i = 0; i < cellCount; i++) {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const inMonth = date.getMonth() === month;
      const isToday =
        date.getFullYear() === today.getFullYear() &&
        date.getMonth() === today.getMonth() &&
        date.getDate() === today.getDate();
      const isSelected =
        selY === date.getFullYear() && selM === date.getMonth() && selD === date.getDate();
      cells.push({
        key: `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`,
        day: date.getDate(),
        inMonth,
        isToday,
        isSelected,
        year: date.getFullYear(),
        month: date.getMonth(),
      });
    }
    return cells;
  }

  toggle(event: MouseEvent): void {
    event.stopPropagation();
    if (this.isDisabled()) return;
    const next = !this.open();
    if (next) {
      if (PtDatetimeComponent.activePicker && PtDatetimeComponent.activePicker !== this) {
        PtDatetimeComponent.activePicker.closePanel(false);
      }
      PtDatetimeComponent.activePicker = this;
      this.syncViewFromValue();
      this.open.set(true);
      queueMicrotask(() => this.updatePanelPlacement());
    } else {
      this.closePanel(true);
    }
  }

  ngOnDestroy(): void {
    if (PtDatetimeComponent.activePicker === this) {
      PtDatetimeComponent.activePicker = null;
    }
  }

  prevMonth(event: MouseEvent): void {
    event.stopPropagation();
    this.shiftMonth(-1);
  }

  nextMonth(event: MouseEvent): void {
    event.stopPropagation();
    this.shiftMonth(1);
  }

  selectDay(cell: CalendarCell, event: MouseEvent): void {
    event.stopPropagation();
    this.selectedYear.set(cell.year);
    this.selectedMonth.set(cell.month);
    this.selectedDay.set(cell.day);
    if (!cell.inMonth) {
      this.viewYear.set(cell.year);
      this.viewMonth.set(cell.month);
    }
    this.emitValue();
  }

  onHourInput(event: Event): void {
    const raw = Number((event.target as HTMLInputElement).value);
    if (!Number.isFinite(raw)) return;
    this.hour.set(this.clamp(Math.trunc(raw), 0, 23));
    this.emitValue();
  }

  onMinuteInput(event: Event): void {
    const raw = Number((event.target as HTMLInputElement).value);
    if (!Number.isFinite(raw)) return;
    this.minute.set(this.clamp(Math.trunc(raw), 0, 59));
    this.emitValue();
  }

  setNow(event: MouseEvent): void {
    event.stopPropagation();
    const now = new Date();
    this.applyDateParts(now);
    this.viewYear.set(now.getFullYear());
    this.viewMonth.set(now.getMonth());
    this.emitValue();
  }

  done(event: MouseEvent): void {
    event.stopPropagation();
    this.emitValue();
    this.closePanel(true);
  }

  writeValue(value: string | null): void {
    this.innerValue = value ?? '';
    this.syncPartsFromValue();
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled = isDisabled;
  }

  private closePanel(markTouched: boolean): void {
    this.open.set(false);
    this.openUp.set(false);
    if (PtDatetimeComponent.activePicker === this) {
      PtDatetimeComponent.activePicker = null;
    }
    if (markTouched) {
      this.onTouched();
    }
  }

  private updatePanelPlacement(): void {
    const root = this.host.nativeElement;
    const panel = root.querySelector('.pt-datetime-panel') as HTMLElement | null;
    const trigger = root.querySelector('.pt-datetime-trigger') as HTMLElement | null;
    if (!panel || !trigger) {
      return;
    }
    const triggerRect = trigger.getBoundingClientRect();
    const panelHeight = panel.getBoundingClientRect().height;
    const gap = 10;
    const spaceBelow = window.innerHeight - triggerRect.bottom;
    const spaceAbove = triggerRect.top;
    this.openUp.set(spaceBelow < panelHeight + gap && spaceAbove > spaceBelow);
  }

  private shiftMonth(delta: number): void {
    const date = new Date(this.viewYear(), this.viewMonth() + delta, 1);
    this.viewYear.set(date.getFullYear());
    this.viewMonth.set(date.getMonth());
  }

  private syncViewFromValue(): void {
    const parsed = parseDatetimeLocal(this.innerValue);
    const base = parsed ?? new Date();
    this.viewYear.set(base.getFullYear());
    this.viewMonth.set(base.getMonth());
    if (parsed) {
      this.applyDateParts(parsed);
    } else {
      const now = new Date();
      this.selectedYear.set(now.getFullYear());
      this.selectedMonth.set(now.getMonth());
      this.selectedDay.set(now.getDate());
      this.hour.set(now.getHours());
      this.minute.set(now.getMinutes());
    }
  }

  private syncPartsFromValue(): void {
    const parsed = parseDatetimeLocal(this.innerValue);
    if (!parsed) {
      return;
    }
    this.applyDateParts(parsed);
    this.viewYear.set(parsed.getFullYear());
    this.viewMonth.set(parsed.getMonth());
  }

  private applyDateParts(date: Date): void {
    this.selectedYear.set(date.getFullYear());
    this.selectedMonth.set(date.getMonth());
    this.selectedDay.set(date.getDate());
    this.hour.set(date.getHours());
    this.minute.set(date.getMinutes());
  }

  private emitValue(): void {
    const y = this.selectedYear();
    const m = this.selectedMonth();
    const d = this.selectedDay();
    if (y == null || m == null || d == null) {
      return;
    }
    const next = toDatetimeLocalValue(new Date(y, m, d, this.hour(), this.minute()));
    this.innerValue = next;
    this.onChange(next);
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
  }
}
