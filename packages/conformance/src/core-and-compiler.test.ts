import { describe, expect, it, vi } from 'vitest';
import {
  createButtonMachine,
  createDialogMachine,
  createSwitchMachine,
} from '@monok-ui/core';
import {
  buttonRecipe,
  compileRnBundle,
  compileWebCss,
  splitNativeStyle,
} from '@monok-ui/style-compiler';
import { resolveTheme } from '@monok-ui/tokens';

describe('@monok-ui/tokens & @monok-ui/style-compiler', () => {
  it('compiles zero-blur sculpted Web CSS across crisp, matte, and warm presets', () => {
    const css = compileWebCss();
    expect(css).toContain('@layer monok.tokens, monok.components;');
    expect(css).toContain('[data-monok-theme="crisp"][data-monok-mode="light"]');
    expect(css).toContain('[data-monok-theme="matte"][data-monok-mode="dark"]');
    expect(css).toContain('[data-monok-theme="warm"][data-monok-mode="light"]');
    expect(css).toContain('[data-scope="switch"][data-part="track"]:active [data-part="thumb"]');
    expect(css).not.toContain('backdrop-filter');
  });

  it('automatically splits Style IR into RN containerStyle and textStyle without leaking text props', () => {
    const theme = resolveTheme('crisp', 'light');
    const split = splitNativeStyle(
      {
        ...buttonRecipe.parts.root,
        ...buttonRecipe.variants!.variant!.primary!.root,
      },
      theme
    );

    expect(split.containerStyle.backgroundColor).toBe('#007AFF');
    expect(split.containerStyle.height).toBe(36);
    expect(split.containerStyle.shadowColor).toBe('#007AFF');
    expect(split.containerStyle.elevation).toBe(4);
    expect(split.containerStyle).not.toHaveProperty('color');
    expect(split.containerStyle).not.toHaveProperty('fontSize');
    expect(split.containerStyle).not.toHaveProperty('cursor');

    expect(split.textStyle.color).toBe('#FFFFFF');
    expect(split.textStyle.fontSize).toBe(13);
    expect(split.textStyle.fontWeight).toBe('600');
  });

  it('generates RN bundles for every preset and color mode', () => {
    const bundle = compileRnBundle();
    expect(bundle.recipes.crisp.light.button?.parts.root?.containerStyle.borderRadius).toBe(9999);
    expect(bundle.recipes.matte.dark.button?.parts.root?.containerStyle.borderRadius).toBe(12);
    expect(bundle.recipes.warm.light.button?.variants.variant?.primary?.root?.containerStyle.backgroundColor).toBe(
      '#E54D35'
    );
  });
});

describe('@monok-ui/core zero-DOM state machines', () => {
  it('ButtonMachine morphs idle -> loading -> done -> idle for async actions', async () => {
    vi.useFakeTimers();
    let resolveWork!: () => void;
    const machine = createButtonMachine({
      doneDurationMs: 500,
      onPress: () => new Promise<void>((res) => { resolveWork = res; }),
    });

    expect(machine.getSnapshot().status).toBe('idle');
    machine.send({ type: 'PRESS' });
    expect(machine.getSnapshot().status).toBe('loading');
    expect(machine.getSnapshot().interactive).toBe(false);

    resolveWork();
    await Promise.resolve();
    expect(machine.getSnapshot().status).toBe('done');

    vi.advanceTimersByTime(500);
    expect(machine.getSnapshot().status).toBe('idle');
    machine.destroy();
    vi.useRealTimers();
  });

  it('SwitchMachine supports uncontrolled, controlled, elastic press, and disabled guards', () => {
    const onChange = vi.fn();
    const sw = createSwitchMachine({ defaultChecked: false, onCheckedChange: onChange });

    sw.send({ type: 'PRESS_START' });
    expect(sw.getSnapshot().pressed).toBe(true);
    sw.send({ type: 'TOGGLE' });
    expect(sw.getSnapshot().checked).toBe(true);
    expect(sw.getSnapshot().state).toBe('checked');
    expect(sw.getSnapshot().pressed).toBe(false);
    expect(onChange).toHaveBeenCalledWith(true);

    sw.syncProps({ disabled: true });
    sw.send({ type: 'TOGGLE' });
    expect(sw.getSnapshot().checked).toBe(true);
    sw.destroy();
  });

  it('DialogMachine enforces closeOnBackdrop / closeOnEscape and records dismiss reasons', () => {
    const onOpenChange = vi.fn();
    const dlg = createDialogMachine({
      defaultOpen: true,
      closeOnBackdrop: false,
      onOpenChange,
    });

    dlg.send({ type: 'CLOSE', reason: 'backdrop' });
    expect(dlg.getSnapshot().open).toBe(true);

    dlg.send({ type: 'CLOSE', reason: 'gesture' });
    expect(dlg.getSnapshot().open).toBe(false);
    expect(dlg.getSnapshot().lastDismissReason).toBe('gesture');
    expect(onOpenChange).toHaveBeenCalledWith(false, 'gesture');
    dlg.destroy();
  });
});
