import '@angular/compiler';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createApp, h, nextTick, ref } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createAccordionMachine,
  createCheckboxMachine,
  createInputMachine,
} from '@monok-ui/core';
import {
  Accordion as ReactAccordion,
  Badge as ReactBadge,
  Card as ReactCard,
  Checkbox as ReactCheckbox,
  Divider as ReactDivider,
  Input as ReactInput,
  ListGroup as ReactListGroup,
  ListRow as ReactListRow,
  MonokProvider as ReactProvider,
  Stack as ReactStack,
  Text as ReactText,
} from '@monok-ui/react';
import {
  MkAccordion as VueAccordion,
  MkBadge as VueBadge,
  MkCard as VueCard,
  MkCheckbox as VueCheckbox,
  MkInput as VueInput,
  MonokProvider as VueProvider,
} from '@monok-ui/vue';
import { MkCheckboxComponent, MkInputComponent } from '@monok-ui/angular';
import {
  Accordion as RnAccordion,
  Badge as RnBadge,
  Card as RnCard,
  Checkbox as RnCheckbox,
  Input as RnInput,
  MonokNativeProvider,
  setRnPrimitives,
} from '@monok-ui/react-native';
import { createAngular } from './angular-host.js';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = '';
  setRnPrimitives(null);
});

describe('Batch 1A core machines: Checkbox, Input, Accordion', () => {
  it('CheckboxMachine supports indeterminate -> true -> false transitions and disabled guards', () => {
    const onChange = vi.fn();
    const cb = createCheckboxMachine({ defaultChecked: 'indeterminate', onCheckedChange: onChange });
    expect(cb.getSnapshot().indeterminate).toBe(true);
    expect(cb.getSnapshot().state).toBe('indeterminate');

    cb.send({ type: 'TOGGLE' });
    expect(cb.getSnapshot().checked).toBe(true);
    expect(onChange).toHaveBeenCalledWith(true);

    cb.send({ type: 'TOGGLE' });
    expect(cb.getSnapshot().checked).toBe(false);
    expect(onChange).toHaveBeenCalledWith(false);

    cb.replaceProps({ disabled: true });
    cb.send({ type: 'TOGGLE' });
    expect(cb.getSnapshot().checked).toBe(false);
    cb.destroy();
  });

  it('InputMachine enforces maxLength, clearable visibility, and CLEAR events', () => {
    const onValueChange = vi.fn();
    const onClear = vi.fn();
    const inp = createInputMachine({
      defaultValue: 'Monok',
      clearable: true,
      maxLength: 8,
      onValueChange,
      onClear,
    });
    expect(inp.getSnapshot().showClear).toBe(true);

    inp.send({ type: 'CHANGE', value: 'MonokUI2026' });
    expect(inp.getSnapshot().value).toBe('MonokUI2');
    expect(onValueChange).toHaveBeenCalledWith('MonokUI2');

    inp.send({ type: 'CLEAR' });
    expect(inp.getSnapshot().value).toBe('');
    expect(inp.getSnapshot().showClear).toBe(false);
    expect(onClear).toHaveBeenCalledTimes(1);
    inp.destroy();
  });

  it('AccordionMachine supports single/non-collapsible and multiple modes with navigation', () => {
    const single = createAccordionMachine({
      items: [{ value: 'a' }, { value: 'b', disabled: true }, { value: 'c' }],
      defaultValue: ['a'],
      collapsible: false,
    });
    // Cannot collapse last open item when collapsible: false
    single.send({ type: 'TOGGLE', value: 'a' });
    expect(single.getSnapshot().value).toEqual(['a']);

    single.send({ type: 'TOGGLE', value: 'c' });
    expect(single.getSnapshot().value).toEqual(['c']);

    single.send({ type: 'NAVIGATE', direction: 'next' });
    expect(single.getSnapshot().focusedValue).toBe('a');
    single.destroy();

    const multi = createAccordionMachine({ multiple: true, defaultValue: ['a'] });
    multi.send({ type: 'TOGGLE', value: 'c' });
    expect(multi.getSnapshot().value).toEqual(['a', 'c']);
    multi.send({ type: 'TOGGLE', value: 'a' });
    expect(multi.getSnapshot().value).toEqual(['c']);
    multi.destroy();
  });
});

describe('Batch 1A cross-framework primitives: React, Vue, Angular, RN', () => {
  it('React renders full first-wave primitives with WCAG ARIA parity', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          ReactProvider,
          { design: 'solid', preset: 'crisp', mode: 'light' },
          React.createElement(
            ReactCard,
            { title: 'Preferences', description: 'Inset hairline group' },
            React.createElement(
              ReactListGroup,
              null,
              React.createElement(
                ReactListRow,
                { trailing: React.createElement(ReactBadge, { tone: 'success' }, 'MIT') },
                React.createElement(ReactText, { size: 'md' }, 'License')
              )
            ),
            React.createElement(ReactDivider),
            React.createElement(
              ReactStack,
              { direction: 'column', gap: 12 },
              React.createElement(ReactCheckbox, {
                defaultChecked: 'indeterminate',
                name: 'terms',
                label: 'Select all',
              }),
              React.createElement(ReactInput, {
                label: 'Package Name',
                defaultValue: 'monok',
                clearable: true,
              }),
              React.createElement(ReactAccordion, {
                defaultValue: ['faq1'],
                items: [
                  { value: 'faq1', title: 'Why zero-blur?', content: 'Crisp tactile depth.' },
                  { value: 'faq2', title: 'MIT?', content: '100% MIT open source.' },
                ],
              })
            )
          )
        )
      );
    });

    const cb = container.querySelector('[role="checkbox"]') as HTMLButtonElement;
    expect(cb.getAttribute('aria-checked')).toBe('mixed');
    await act(async () => {
      cb.click();
    });
    expect(cb.getAttribute('aria-checked')).toBe('true');

    const inputEl = container.querySelector('input[type="text"]') as HTMLInputElement;
    expect(inputEl.value).toBe('monok');
    const clearBtn = container.querySelector('[data-part="clear-trigger"]') as HTMLButtonElement;
    await act(async () => {
      clearBtn.click();
    });
    expect(inputEl.value).toBe('');

    const accTriggers = container.querySelectorAll('[data-scope="accordion"][data-part="trigger"]');
    expect(accTriggers[0]?.getAttribute('aria-expanded')).toBe('true');
    expect(accTriggers[1]?.getAttribute('aria-expanded')).toBe('false');
    await act(async () => {
      (accTriggers[1] as HTMLButtonElement).click();
    });
    expect(accTriggers[1]?.getAttribute('aria-expanded')).toBe('true');

    await act(async () => {
      root.unmount();
    });
  });

  it('Vue 3 renders v-model Checkbox, Input, Accordion, Card & Badge', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const agreed = ref<boolean | 'indeterminate'>(false);
    const text = ref('hello');
    const openAcc = ref<string[]>(['one']);

    const app = createApp({
      setup() {
        return () =>
          h(VueProvider, { design: 'solid', preset: 'crisp', mode: 'light' }, () => [
            h(VueCard, { title: 'Vue Card' }, () => [
              h(VueBadge, { tone: 'accent' }, () => 'Preview'),
              h(VueCheckbox, {
                modelValue: agreed.value,
                'onUpdate:modelValue': (v: boolean | 'indeterminate') => {
                  agreed.value = v;
                },
                label: 'Agree',
              }),
              h(VueInput, {
                modelValue: text.value,
                'onUpdate:modelValue': (v: string) => {
                  text.value = v;
                },
                clearable: true,
              }),
              h(VueAccordion, {
                modelValue: openAcc.value,
                'onUpdate:modelValue': (v: string[]) => {
                  openAcc.value = v;
                },
                items: [
                  { value: 'one', title: 'One', content: 'C1' },
                  { value: 'two', title: 'Two', content: 'C2' },
                ],
              }),
            ]),
          ]);
      },
    });

    app.mount(container);
    await nextTick();

    (container.querySelector('[role="checkbox"]') as HTMLButtonElement).click();
    await nextTick();
    expect(agreed.value).toBe(true);

    (container.querySelector('[data-part="clear-trigger"]') as HTMLButtonElement).click();
    await nextTick();
    expect(text.value).toBe('');

    const triggers = container.querySelectorAll('[data-scope="accordion"][data-part="trigger"]');
    (triggers[1] as HTMLButtonElement).click();
    await nextTick();
    expect(openAcc.value).toEqual(['two']);

    app.unmount();
  });

  it('Angular Checkbox & Input honor CVA writeValue without emitting onChange', () => {
    const cb = createAngular(MkCheckboxComponent);
    cb.defaultChecked = 'indeterminate';
    cb.ngOnInit();
    const cbChange = vi.fn();
    cb.registerOnChange(cbChange);

    cb.setDisabledState(true);
    cb.writeValue(true);
    expect(cb.bridge.snapshot().checked).toBe(true);
    expect(cbChange).not.toHaveBeenCalled();
    cb.setDisabledState(false);
    cb.toggle();
    expect(cb.bridge.snapshot().checked).toBe(false);
    expect(cbChange).toHaveBeenCalledWith(false);
    cb.ngOnDestroy();

    const inp = createAngular(MkInputComponent);
    inp.clearable = true;
    inp.ngOnInit();
    const inpChange = vi.fn();
    inp.registerOnChange(inpChange);
    inp.writeValue('seed');
    expect(inp.bridge.snapshot().value).toBe('seed');
    expect(inpChange).not.toHaveBeenCalled();
    inp.clear();
    expect(inp.bridge.snapshot().value).toBe('');
    expect(inpChange).toHaveBeenCalledWith('');
    inp.ngOnDestroy();
  });

  it('React Native renders Card, Badge, Checkbox, real TextInput control, and Accordion', async () => {
    const pickSafe = (props: Record<string, any>) => {
      const safe: Record<string, any> = {};
      for (const [k, v] of Object.entries(props)) {
        if (k.startsWith('data-') || k === 'role' || k === 'disabled') safe[k] = v;
      }
      return safe;
    };

    setRnPrimitives({
      View: ({ children, style, ...rest }: any) =>
        React.createElement('div', { ...pickSafe(rest), 'data-style': JSON.stringify(style ?? {}) }, children),
      Text: ({ children, style, ...rest }: any) =>
        React.createElement('span', { ...pickSafe(rest), 'data-style': JSON.stringify(style ?? {}) }, children),
      TextInput: ({ onChangeText, value, ...rest }: any) =>
        React.createElement('input', {
          ...pickSafe(rest),
          value: value ?? '',
          onChange: (e: any) => onChangeText?.(e.target.value),
        }),
      Pressable: ({ children, style, onPress, ...rest }: any) =>
        React.createElement(
          'button',
          { ...pickSafe(rest), 'data-style': JSON.stringify(style ?? {}), onClick: onPress },
          children
        ),
      BackHandler: { addEventListener: () => ({ remove: () => {} }) },
      Platform: { OS: 'ios' },
    });

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          MonokNativeProvider,
          { preset: 'crisp', mode: 'light' },
          React.createElement(
            React.Fragment,
            null,
            React.createElement(
              RnCard,
              { title: 'RN Card' },
              React.createElement(RnBadge, { tone: 'solid' }, 'Live'),
              React.createElement(RnCheckbox, { label: 'Confirm' }),
              React.createElement(RnInput, { label: 'Memo', defaultValue: 'flight', clearable: true }),
              React.createElement(RnAccordion, {
                items: [{ value: 'details', title: 'Details', content: 'Gate A4' }],
              })
            )
          )
        )
      );
    });

    expect(container.querySelector('input')?.value).toBe('flight');
    const cb = container.querySelector('[role="checkbox"]') as HTMLButtonElement;
    await act(async () => {
      cb.click();
    });
    expect(container.querySelector('[data-scope="checkbox"]')?.getAttribute('data-state')).toBe('checked');

    await act(async () => {
      root.unmount();
    });
  });
});
