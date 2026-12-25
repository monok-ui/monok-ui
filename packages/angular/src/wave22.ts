import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import {
  nextSortState,
  sortAndPaginateRows,
  type SortState,
  type SortableColumnDef,
} from '@monok-ui/core';

export interface AngularSortableColumn extends SortableColumnDef<Record<string, unknown>> {
  header: string;
}

@Component({
  selector: 'mk-sortable-data-table',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div data-scope="sortable-table" data-part="root">
      <table data-scope="data-table" data-part="root" [attr.aria-label]="ariaLabel">
        <thead>
          <tr>
            @for (col of columns; track col.id) {
              <th data-scope="data-table" data-part="th" [attr.aria-sort]="getAriaSort(col.id)">
                <button
                  type="button"
                  style="border: 0; background: transparent; color: inherit; font-weight: 600; cursor: pointer; padding: 0; text-align: start;"
                  (click)="toggleSort(col.id)"
                >
                  {{ col.header }}{{ getIndicator(col.id) }}
                </button>
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of view.rows; track row['id']) {
            <tr>
              @for (col of columns; track col.id) {
                <td data-scope="data-table" data-part="td">{{ formatCell(col, row) }}</td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class MkSortableDataTableComponent {
  @Input() rows: Array<Record<string, unknown> & { id: string }> = [];
  @Input() columns: AngularSortableColumn[] = [];
  @Input() pageSize?: number;
  @Input() ariaLabel = 'Data table';

  sort: SortState = { columnId: null, direction: null };
  page = 1;

  get view() {
    return sortAndPaginateRows(this.rows, this.columns, this.sort, {
      page: this.page,
      pageSize: this.pageSize,
    });
  }

  toggleSort(columnId: string): void {
    this.sort = nextSortState(this.sort, columnId);
    this.page = 1;
  }

  getAriaSort(columnId: string): 'ascending' | 'descending' | 'none' {
    if (this.sort.columnId !== columnId || !this.sort.direction) return 'none';
    return this.sort.direction === 'asc' ? 'ascending' : 'descending';
  }

  getIndicator(columnId: string): string {
    if (this.sort.columnId !== columnId || !this.sort.direction) return '';
    return this.sort.direction === 'asc' ? ' ↑' : ' ↓';
  }

  formatCell(col: AngularSortableColumn, row: Record<string, unknown>): string {
    return String(col.accessor(row) ?? '—');
  }
}
