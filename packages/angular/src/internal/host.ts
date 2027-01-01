import { Directive, Input } from '@angular/core';
import { FieldComponent as AdapterFieldComponent } from '@monok-ui/adapters/angular';

/**
 * Thin subclass so source-based doc extractors (`monok-ui-docs/scripts/lib/api.ts`) see the
 * inherited `@Input()` decorators and JSDoc comments on `packages/angular` field components.
 * All behavior lives in `@monok-ui/adapters/angular`.
 */
@Directive()
export abstract class FieldComponent<TSnapshot, TEvent, TProps, TValue> extends AdapterFieldComponent<
  TSnapshot,
  TEvent,
  TProps,
  TValue
> {
  /** Id of the control itself, not of the element around it. Generated when left out. */
  @Input() override id?: string;
  /** Field name for form submission. */
  @Input() override name?: string;
  /** Visible label. Without it, pass `aria-label`. */
  @Input() override label?: string;
  /** Help text. */
  @Input() override description?: string;
  /** Name for screen readers when there is no visible label. */
  @Input('aria-label') override ariaLabel?: string;
  /** Id of an element that names the field, in place of `label`. `mk-search-field` ignores it. */
  @Input('aria-labelledby') override ariaLabelledBy?: string;
  /**
   * Id of an element with more about the field, read along with the help and error text. `mk-search-field`
   * ignores it.
   */
  @Input('aria-describedby') override ariaDescribedBy?: string;
}
