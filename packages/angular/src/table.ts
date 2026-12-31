import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  ContentChildren,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  Output,
  QueryList,
  signal,
  type OnChanges,
  type OnDestroy,
} from '@angular/core';
import type { SortState } from '@monok-ui/core';
import {
  connectTable,
  createPartBinding,
  toggleAllTableRows,
  toggleTableRow,
  type TableAlign,
} from '@monok-ui/dom';
import { MkCheckboxComponent } from './checkbox.js';
import { MkSpinnerComponent } from './display.js';
import { MONOK_I18N } from './i18n.js';
import { MkAfterRenderDirective, MkIconComponent, MkPartDirective, MkSlotDirective } from './internal/directives.js';

export type { SortState, TableAlign };

export interface MkTableColumn<T = any> {
  /** Unique identifier for this column. */
  id: string;
  /** Visible heading rendered in the column header cell. */
  header: string;
  /** Extracts the sortable and default display value from a row. */
  accessor?: (row: T) => string | number | boolean | null | undefined;
  /** Optional plain-text cell formatter. Use `mkSlot="cell"` for custom markup. */
  cell?: (row: T, index: number) => string;
  /** Horizontal alignment for the column header and body cells. */
  align?: TableAlign;
  /** Enables click-to-sort cycling and `aria-sort` on this column header. */
  sortable?: boolean;
}

const EMPTY_SORT: SortState = { columnId: null, direction: null };
let tableSequence = 0;

/**
 * @slot {{ row: T; column: MkTableColumn<T>; value: any; index: number }} cell - Content of every body cell.
 * @slot empty - Content shown when there are no rows, in place of the text in `empty`.
 */
@Component({
  selector: 'mk-table',
  standalone: true,
  host: { '[attr.id]': 'id ?? null' },
  imports: [
    MkAfterRenderDirective,
    MkCheckboxComponent,
    MkIconComponent,
    MkPartDirective,
    MkSpinnerComponent,
    NgTemplateOutlet,
  ],
  template: `
    <ng-container [mkAfterRender]="afterRender" />
    <table [mkPart]="parts().table">
        @if (caption) {
          <caption [mkPart]="parts().caption">{{ caption }}</caption>
        }
        <thead [mkPart]="parts().thead">
          <tr [mkPart]="parts().headerRow">
            @if (selectable()) {
              <th [mkPart]="parts().selectionHeaderCell">
                <mk-checkbox
                  [aria-label]="messages().selectAll"
                  [checked]="parts().selectAllDisabled ? false : parts().selection.headerChecked"
                  [disabled]="parts().selectAllDisabled"
                  (checkedChange)="toggleAll($event === true)"
                />
              </th>
            }
            @for (column of columns; track column.id) {
              @let dir = parts().getSortDirection(column);
              <th [mkPart]="parts().getHeaderCell(column)">
                @if (column.sortable) {
                  <button [mkPart]="parts().getSortButton(column)">
                    <span>{{ column.header }}</span>
                    <span [mkPart]="parts().getSortIndicator(column)">
                      <mk-icon [name]="dir === 'asc' ? 'sortAsc' : dir === 'desc' ? 'sortDesc' : 'sort'" />
                    </span>
                  </button>
                } @else {
                  {{ column.header }}
                }
              </th>
            }
          </tr>
        </thead>
        <tbody [mkPart]="parts().tbody">
          @if (loading) {
            <tr data-scope="table" data-part="row">
              <td [mkPart]="parts().statusCell">
                <div [mkPart]="parts().loading">
                  <mk-spinner size="sm" [label]="messages().loading" />
                  <span aria-hidden="true">{{ messages().loading }}</span>
                </div>
              </td>
            </tr>
          } @else if (parts().sortedRows.length === 0) {
            <tr data-scope="table" data-part="row">
              <td [mkPart]="parts().statusCell">
                <div [mkPart]="parts().empty">
                  @if (emptySlot(); as emptyTpl) {
                    <ng-container [ngTemplateOutlet]="emptyTpl" />
                  } @else {
                    {{ empty ?? messages().empty }}
                  }
                </div>
              </td>
            </tr>
          } @else {
            @for (entry of parts().sortedRows; track entry.key) {
              @let selected = parts().selection.selectedSet.has(entry.key);
              <tr [mkPart]="parts().getRow(entry.key, selected)">
                @if (selectable()) {
                  <td [mkPart]="parts().selectionCell">
                    <mk-checkbox
                      [aria-label]="parts().getRowSelectLabel(entry.index)"
                      [checked]="selected"
                      (checkedChange)="toggleRow(entry.key, $event === true)"
                    />
                  </td>
                }
                @for (column of columns; track column.id) {
                  <td [mkPart]="parts().getCell(column)">
                    @if (cellSlot(); as cellTpl) {
                      <ng-container
                        [ngTemplateOutlet]="cellTpl"
                        [ngTemplateOutletContext]="{ item: entry.row, row: entry.row, column: column, value: column.accessor?.(entry.row), index: entry.index, close: noop }"
                      />
                    } @else if (column.cell) {
                      {{ column.cell(entry.row, entry.index) }}
                    } @else {
                      {{ parts().formatValue(column.accessor?.(entry.row)) }}
                    }
                  </td>
                }
              </tr>
            }
          }
        </tbody>
    </table>
  `,
})
export class MkTableComponent<T = any> implements OnChanges, OnDestroy {
  /** Id of the element. The id of its caption starts with it, or with a generated one. */
  @Input() id?: string;
  /** Column definitions describing headers, values, and sorting. */
  @Input({ required: true }) columns: MkTableColumn<T>[] = [];
  /** Data rows to display in the table body. */
  @Input({ required: true }) rows: T[] = [];
  /** Returns a stable unique key for each row. */
  @Input({ required: true }) rowKey: (row: T, index: number) => string = (_row, index) => String(index);
  /** Accessible title rendered as the table caption and scroll container name. */
  @Input() caption?: string;
  /** Accessible name of the table when it has no caption. */
  @Input('aria-label') ariaLabel?: string;
  /** Controlled sorting state. */
  @Input() sort?: SortState;
  /** Initial sorting state when uncontrolled. */
  @Input() defaultSort: SortState = EMPTY_SORT;
  /** Controlled list of selected row keys; enables the checkbox column when set. */
  @Input() selectedKeys?: string[];
  /** Initial selected row keys when uncontrolled; enables the checkbox column when set. */
  @Input() defaultSelectedKeys?: string[];
  /** Shows a loading indicator in place of data rows while keeping headers visible. */
  @Input({ transform: booleanAttribute }) loading = false;
  /** Text shown when there are no rows to display. */
  @Input() empty?: string;
  /** Fires with the new order when the user presses a sortable header: ascending, descending, then none. */
  @Output() readonly sortChange = new EventEmitter<SortState>();
  /**
   * Fires with the keys of all selected rows when the user changes the selection. Listening to it shows the
   * checkbox column.
   */
  @Output() readonly selectedKeysChange = new EventEmitter<string[]>();

  @ContentChildren(MkSlotDirective) private slots?: QueryList<MkSlotDirective>;

  private readonly uid = `mk-table-${(tableSequence += 1)}`;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly binding = createPartBinding(this.host);
  private readonly i18n = inject(MONOK_I18N);
  private readonly inputs = signal(0);
  private readonly innerSort = signal<SortState>(EMPTY_SORT);
  private readonly innerSelected = signal<string[]>([]);
  private initializedDefaults = false;
  protected readonly noop = () => {};
  protected readonly afterRender = () => this.binding.update(this.parts().container);

  protected readonly messages = computed(() => this.i18n().messages);

  protected readonly selectable = computed(() => {
    this.inputs();
    return (
      this.selectedKeys !== undefined ||
      this.defaultSelectedKeys !== undefined ||
      this.selectedKeysChange.observed
    );
  });

  private get currentSelected(): string[] {
    return this.selectedKeys !== undefined ? this.selectedKeys : this.innerSelected();
  }

  protected readonly parts = computed(() => {
    this.inputs();
    const { locale, messages, t } = this.i18n();
    const currentSort = this.sort !== undefined ? this.sort : this.innerSort();
    return connectTable(this.id ?? this.uid, {
      columns: this.columns,
      rows: this.rows,
      rowKey: this.rowKey,
      sort: currentSort,
      onSortChange: (next) => {
        if (this.sort === undefined) this.innerSort.set(next);
        this.sortChange.emit(next);
      },
      selectable: this.selectable(),
      selectedKeys: this.currentSelected,
      hasCaption: Boolean(this.caption),
      scrollRegionLabel: this.ariaLabel ?? messages.tableScrollRegion,
      selectAllLabel: messages.selectAll,
      selectRowLabel: (row) => t('selectRow', { row }),
      loading: this.loading,
      locale,
    });
  });

  protected toggleAll(nextChecked: boolean): void {
    const visibleKeys = this.parts().sortedRows.map((entry) => entry.key);
    const next = toggleAllTableRows(visibleKeys, this.currentSelected, nextChecked);
    if (this.selectedKeys === undefined) this.innerSelected.set(next);
    this.selectedKeysChange.emit(next);
  }

  protected toggleRow(key: string, nextChecked: boolean): void {
    const next = toggleTableRow(this.currentSelected, key, nextChecked);
    if (this.selectedKeys === undefined) this.innerSelected.set(next);
    this.selectedKeysChange.emit(next);
  }

  protected cellSlot() {
    return this.slots?.find((slot) => slot.mkSlot === 'cell')?.template ?? null;
  }

  protected emptySlot() {
    return this.slots?.find((slot) => slot.mkSlot === 'empty')?.template ?? null;
  }

  ngOnChanges(): void {
    if (!this.initializedDefaults) {
      this.initializedDefaults = true;
      this.innerSort.set(this.defaultSort);
      this.innerSelected.set(this.defaultSelectedKeys ?? []);
    }
    this.inputs.update((version) => version + 1);
  }

  ngOnDestroy(): void {
    this.binding.destroy();
  }
}
