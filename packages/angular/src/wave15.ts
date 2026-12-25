import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  type OnDestroy,
} from '@angular/core';
import { createEditableMachine, type LivePoliteness } from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { createMachineSignal } from './machine-signal.js';

@Component({
  selector: 'mk-editable',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      data-scope="editable"
      data-part="root"
      [attr.data-state]="ctrl.snapshot().state"
      [attr.data-disabled]="ctrl.snapshot().disabled ? 'true' : null"
    >
      @if (ctrl.snapshot().editing) {
        <input
          type="text"
          data-part="input"
          [attr.aria-label]="inputLabel"
          [value]="ctrl.snapshot().draft"
          (input)="onInput($event)"
          (blur)="ctrl.send({ type: 'BLUR' })"
          (keydown)="onKeydown($event)"
        />
      } @else {
        <button
          type="button"
          data-part="preview"
          [disabled]="ctrl.snapshot().disabled"
          [attr.data-empty]="ctrl.snapshot().isEmpty ? 'true' : null"
          (click)="ctrl.send({ type: 'EDIT' })"
        >
          {{ ctrl.snapshot().isEmpty ? placeholder : ctrl.snapshot().value }}
        </button>
      }
    </div>
  `,
})
export class MkEditableComponent implements OnDestroy {
  @Input() set value(v: string | undefined) {
    this.ctrl.patchProps({ value: v });
  }
  @Input() set defaultValue(v: string) {
    this.ctrl.patchProps({ defaultValue: v });
    this.ctrl.send({ type: 'SYNC_EXTERNAL', value: v });
  }
  @Input() placeholder = 'Click to edit';
  @Input() inputLabel = 'Edit value';
  @Input() set disabled(v: boolean) {
    this.ctrl.patchProps({ disabled: v });
  }
  @Input() set readOnly(v: boolean) {
    this.ctrl.patchProps({ readOnly: v });
  }
  @Output() valueChange = new EventEmitter<string>();
  @Output() valueCommit = new EventEmitter<string>();
  @Output() editCancel = new EventEmitter<string>();

  readonly ctrl = createMachineSignal(
    createEditableMachine({
      onValueChange: (val) => this.valueChange.emit(val),
      onValueCommit: (val) => this.valueCommit.emit(val),
      onCancel: (prev) => this.editCancel.emit(prev),
    })
  );

  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.ctrl.send({ type: 'CHANGE', value: target.value });
  }

  onKeydown(event: KeyboardEvent): void {
    if (isImeComposing(event)) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      this.ctrl.send({ type: 'COMMIT' });
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.ctrl.send({ type: 'CANCEL' });
    }
  }

  ngOnDestroy(): void {
    this.ctrl.destroy();
  }
}

@Component({
  selector: 'mk-live-region',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      data-scope="live-region"
      data-part="root"
      [attr.data-hidden]="visuallyHidden ? 'true' : null"
      [attr.role]="politeness === 'assertive' ? 'alert' : 'status'"
      [attr.aria-live]="politeness"
      aria-atomic="true"
    >
      {{ message }}
    </div>
  `,
})
export class MkLiveRegionComponent {
  @Input() message = '';
  @Input() politeness: LivePoliteness = 'polite';
  @Input() visuallyHidden = true;
}

@Component({
  selector: 'mk-empty-state',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section data-scope="empty-state" data-part="root" role="status" aria-live="polite">
      <h3 data-part="title">{{ title }}</h3>
      @if (description) {
        <p data-part="description">{{ description }}</p>
      }
      <div data-part="actions"><ng-content /></div>
    </section>
  `,
})
export class MkEmptyStateComponent {
  @Input() title = '';
  @Input() description = '';
}
