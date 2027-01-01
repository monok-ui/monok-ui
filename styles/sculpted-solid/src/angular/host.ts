import { Directive, Input } from '@angular/core';
import { FieldComponent as AdapterFieldComponent } from '@monok-ui/adapters/angular';

@Directive()
export abstract class FieldComponent<TSnapshot, TEvent, TProps, TValue> extends AdapterFieldComponent<
  TSnapshot,
  TEvent,
  TProps,
  TValue
> {
  @Input() override id?: string;
  @Input() override name?: string;
  @Input() override label?: string;
  @Input() override description?: string;
  @Input('aria-label') override ariaLabel?: string;
  @Input('aria-labelledby') override ariaLabelledBy?: string;
  @Input('aria-describedby') override ariaDescribedBy?: string;
}
