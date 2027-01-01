import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  numberAttribute,
  Output,
  QueryList,
  signal,
  ViewChildren,
  type AfterViewInit,
  type OnChanges,
  type OnDestroy,
} from '@angular/core';
import {
  applyWheelDateSelection,
  attachWheelColumn,
  buildWheelDatePickerModel,
  clearWheelTypeahead,
  connectWheelPicker,
  createWheelTypeahead,
  resolveWheelValue,
  type WheelColumn,
  type WheelDatePickerMode,
  type WheelItem,
  type WheelValue,
} from '@monok-ui/dom';
import { MONOK_I18N } from './theme.js';
import { AfterRenderDirective, PartDirective } from './directives.js';

export type { WheelColumn, WheelDatePickerMode, WheelItem, WheelValue };

let wheelSeq = 0;

@Component({
  selector: 'mk-glass-wheel-picker',
  standalone: true,
  imports: [AfterRenderDirective, PartDirective],
  host: { '[attr.aria-label]': 'null', '[attr.id]': 'null' },
  template: `
    <ng-container [mkGlassAfterRender]="afterRender" />
    <div [mkGlassPart]="parts().root" [attr.id]="id || null" [attr.data-mode]="dataMode || null">
      <div [mkGlassPart]="parts().highlight"></div>
      @for (column of columns; track column.id) {
        <div [mkGlassPart]="parts().getColumn(column)">
          <div #listEl [mkGlassPart]="parts().getList(column)">
            @for (item of column.items; track item.value; let i = $index) {
              <div [mkGlassPart]="parts().getItem(column, item, i)">
                <span [mkGlassPart]="parts().getItemLabel()">{{ item.label }}</span>
              </div>
            }
          </div>
          @if (column.suffix) {
            <span [mkGlassPart]="parts().getSuffix()">{{ column.suffix }}</span>
          }
        </div>
      }
    </div>
  `,
})
export class WheelPicker implements OnChanges, AfterViewInit, OnDestroy {
  /** Id of the group of wheels. The ids of the options start with it, or with a generated one. */
  @Input() id?: string;
  /** Column definitions displayed side by side. */
  @Input({ required: true }) columns: readonly WheelColumn[] = [];
  /** Controlled selected value per column id. */
  @Input() value?: WheelValue;
  /** Initial selected value per column id when uncontrolled. */
  @Input() defaultValue?: WheelValue;
  /** Disables interaction across all columns. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Accessible name for the wheel group. */
  @Input('aria-label') ariaLabel?: string;
  /** Internal. The date picker marks its mode for the stylesheet. */
  @Input() dataMode?: string;
  /** Fires with the values of all columns when the user changes one of them. */
  @Output() readonly valueChange = new EventEmitter<WheelValue>();

  @ViewChildren('listEl') private listRefs?: QueryList<ElementRef<HTMLElement>>;

  private readonly i18n = inject(MONOK_I18N);
  private readonly uid = `mk-wheel-${(wheelSeq += 1)}`;
  private readonly inputs = signal(0);
  private readonly innerValue = signal<WheelValue>({});
  private initializedDefault = false;
  private readonly typeahead = createWheelTypeahead();
  private readonly controllers = new Map<
    string,
    { el: HTMLElement; ctrl: ReturnType<typeof attachWheelColumn> }
  >();

  protected readonly currentValue = computed(() => {
    this.inputs();
    const raw = this.value !== undefined ? this.value : this.innerValue();
    return resolveWheelValue(this.columns, raw);
  });

  protected readonly parts = computed(() => {
    this.inputs();
    const { messages } = this.i18n();
    return connectWheelPicker(
      {
        id: this.id ?? this.uid,
        columns: this.columns,
        value: this.currentValue(),
        disabled: this.disabled,
        label: this.ariaLabel ?? messages.wheelPicker,
        onSelect: (columnId, itemValue, index) => {
          this.commit(columnId, itemValue);
          this.controllers.get(columnId)?.ctrl.syncIndex(index);
        },
      },
      this.typeahead
    );
  });

  protected readonly afterRender = () => {
    this.syncControllers();
  };

  ngOnChanges(): void {
    if (!this.initializedDefault && this.defaultValue !== undefined) {
      this.initializedDefault = true;
      this.innerValue.set(resolveWheelValue(this.columns, this.defaultValue));
    }
    this.inputs.update((v) => v + 1);
  }

  ngAfterViewInit(): void {
    this.syncControllers();
  }

  private commit(columnId: string, nextItemValue: string): void {
    const prev = this.currentValue();
    if (prev[columnId] === nextItemValue) return;
    const next = { ...prev, [columnId]: nextItemValue };
    if (this.value === undefined) this.innerValue.set(next);
    this.valueChange.emit(next);
  }

  private syncControllers(): void {
    const refs = this.listRefs?.toArray() ?? [];
    const seen = new Set<string>();
    for (const ref of refs) {
      const el = ref.nativeElement;
      const colId = el.getAttribute('data-column');
      if (!colId) continue;
      seen.add(colId);
      const existing = this.controllers.get(colId);
      if (existing && existing.el !== el) {
        existing.ctrl.destroy();
        this.controllers.delete(colId);
      }
      if (!this.controllers.has(colId)) {
        this.controllers.set(colId, {
          el,
          ctrl: attachWheelColumn(el, {
            getItems: () => this.columns.find((entry) => entry.id === colId)?.items ?? [],
            onSnap: (itemValue) => this.commit(colId, itemValue),
          }),
        });
      }
    }
    for (const [colId, entry] of this.controllers) {
      if (!seen.has(colId)) {
        entry.ctrl.destroy();
        this.controllers.delete(colId);
      }
    }
    const val = this.currentValue();
    for (const col of this.columns) {
      const idx = col.items.findIndex((item) => item.value === val[col.id]);
      this.controllers.get(col.id)?.ctrl.syncIndex(idx >= 0 ? idx : 0);
    }
  }

  ngOnDestroy(): void {
    clearWheelTypeahead(this.typeahead);
    for (const entry of this.controllers.values()) entry.ctrl.destroy();
    this.controllers.clear();
  }
}

@Component({
  selector: 'mk-glass-wheel-date-picker',
  standalone: true,
  imports: [WheelPicker],
  host: { '[attr.aria-label]': 'null' },
  template: `
    <mk-glass-wheel-picker
      [columns]="model().columns"
      [value]="model().wheelValue"
      [disabled]="disabled"
      [aria-label]="label()"
      [dataMode]="mode"
      (valueChange)="handleChange($event)"
    />
  `,
})
export class WheelDatePicker implements OnChanges {
  /** Selects date only, time only, or combined date and time wheels. */
  @Input() mode: WheelDatePickerMode = 'date';
  /** Controlled ISO value (`YYYY-MM-DD`, `HH:mm`, or `YYYY-MM-DDTHH:mm`). */
  @Input() value?: string;
  /** Initial ISO value when uncontrolled. */
  @Input() defaultValue?: string;
  /** Minimum selectable ISO date/time string. */
  @Input() min?: string;
  /** Maximum selectable ISO date/time string. */
  @Input() max?: string;
  /** Interval in minutes for the minute wheel. */
  @Input({ transform: numberAttribute }) minuteStep = 1;
  /** Optional BCP-47 locale override for month names, column order, digits and hour cycle. */
  @Input() locale?: string;
  /** Disables interaction across all wheels. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Accessible name for the picker group. */
  @Input('aria-label') ariaLabel?: string;
  /** Fires with the new ISO value, in the format of `mode`, when the user changes a wheel. */
  @Output() readonly valueChange = new EventEmitter<string>();

  private readonly i18n = inject(MONOK_I18N);
  private readonly inputs = signal(0);
  private readonly innerValue = signal<string | undefined>(undefined);
  private initializedDefault = false;

  protected readonly model = computed(() => {
    this.inputs();
    const i18n = this.i18n();
    const active = this.value !== undefined ? this.value : this.innerValue();
    return buildWheelDatePickerModel({
      mode: this.mode,
      value: active,
      locale: this.locale ?? i18n.locale,
      min: this.min,
      max: this.max,
      minuteStep: this.minuteStep,
      labels: {
        year: i18n.messages.year,
        month: i18n.messages.month,
        day: i18n.messages.day,
        hour: i18n.messages.hour,
        minute: i18n.messages.minute,
        dayPeriod: i18n.messages.dayPeriod,
      },
    });
  });

  protected readonly label = computed(() => {
    this.inputs();
    const { messages } = this.i18n();
    if (this.ariaLabel) return this.ariaLabel;
    return this.mode === 'time'
      ? messages.timePicker
      : this.mode === 'datetime'
        ? messages.dateTimePicker
        : messages.datePicker;
  });

  ngOnChanges(): void {
    if (!this.initializedDefault && this.defaultValue !== undefined) {
      this.initializedDefault = true;
      this.innerValue.set(this.defaultValue);
    }
    this.inputs.update((v) => v + 1);
  }

  protected handleChange(nextWheel: WheelValue): void {
    const current = this.model();
    let changedCol: string | null = null;
    for (const col of current.columns) {
      if (nextWheel[col.id] !== current.wheelValue[col.id]) {
        changedCol = col.id;
        break;
      }
    }
    if (!changedCol) return;
    const selected = nextWheel[changedCol];
    if (selected === undefined) return;
    const nextIso = applyWheelDateSelection({
      mode: this.mode,
      current: current.parts,
      columnId: changedCol,
      selectedValue: selected,
      is12Hour: current.is12Hour,
      min: this.min,
      max: this.max,
    });
    if (this.value === undefined) this.innerValue.set(nextIso);
    if (nextIso !== current.formattedValue) this.valueChange.emit(nextIso);
  }
}
