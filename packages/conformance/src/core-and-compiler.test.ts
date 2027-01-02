import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import {
  createAsyncActionMachine,
  createButtonBehavior,
  createDialogMachine,
  createSwitchMachine,
  createTabsMachine,
} from '@monok-ui/core';
import {
  compileDesignPackTokens,
  contrastRatio,
  type DesignPackTokenDefinition,
} from '@monok-ui/tokens';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');
const solidPack = JSON.parse(
  fs.readFileSync(path.join(repoRoot, 'styles/sculpted-solid/tokens.json'), 'utf8')
) as DesignPackTokenDefinition;

describe('Token compiler, style isolation & WCAG AA Contrast', () => {
  it('compiles 3 targets (Web CSS, RN TS, Native JSON) with scoped --mk-solid-* vars and zero backdrop-filter', () => {
    const compiled = compileDesignPackTokens(solidPack);
    expect(compiled.webCss).toContain('@layer monok.tokens');
    expect(compiled.webCss).toContain('[data-mk-design="solid"][data-mk-preset="crisp"][data-mk-mode="light"]');
    expect(compiled.webCss).toContain('--mk-solid-action-background:');
    expect(compiled.webCss).not.toContain('backdrop-filter');

    expect(compiled.rnTs).toContain('resolveDesignPackTokens');
    expect(JSON.parse(compiled.nativeJson).designId).toBe('solid');
  });

  it('keeps built Sculpted Solid & Liquid Glass CSS isolated without global variable collisions', () => {
    const solidCss = fs.readFileSync(
      path.join(repoRoot, 'styles/sculpted-solid/dist/styles.css'),
      'utf8'
    );
    const glassCss = fs.readFileSync(
      path.join(repoRoot, 'styles/liquid-glass/dist/styles.css'),
      'utf8'
    );

    expect(solidCss).toContain('.mk-solid');
    expect(solidCss).toContain('--mk-solid-action-top');
    expect(solidCss).not.toContain('backdrop-filter');

    expect(glassCss).toContain('.mk-glass');
    expect(glassCss).toContain('--mk-glass-fill');
    expect(glassCss).not.toMatch(/--mk-solid-|\.mk-solid/);
    expect(solidCss).not.toMatch(/--mk-glass-|\.mk-glass/);
  });

  it('meets >= 4.5:1 WCAG AA contrast across the action & success surfaces of Sculpted Solid', () => {
    // Liquid Glass keeps the original colors of Glisse, see its SPEC.md.
    const packs: DesignPackTokenDefinition[] = [solidPack];

    for (const pack of packs) {
      for (const [presetName, modes] of Object.entries(pack.presets)) {
        for (const mode of ['light', 'dark'] as const) {
          const c = modes[mode].colors;
          const fg = c.actionForeground!;
          for (const bgKey of ['actionBackground', 'actionTop', 'actionBottom'] as const) {
            const bg = c[bgKey];
            if (bg) {
              expect(
                contrastRatio(fg, bg),
                `${pack.designId}/${presetName}/${mode} ${bgKey}(${bg}) vs ${fg}`
              ).toBeGreaterThanOrEqual(4.5);
            }
          }
          if (c.successBackground && c.successForeground) {
            expect(
              contrastRatio(c.successForeground, c.successBackground),
              `${pack.designId}/${presetName}/${mode} success`
            ).toBeGreaterThanOrEqual(4.5);
          }
        }
      }
    }
  });
});

describe('@monok-ui/core zero-DOM state machines & P0 regressions', () => {
  it('P0 #1: replaceProps clears removed/omitted props cleanly instead of leaving stale values stuck', () => {
    const sw = createSwitchMachine({ checked: true, disabled: true });
    expect(sw.getSnapshot().checked).toBe(true);
    expect(sw.getSnapshot().disabled).toBe(true);

    // Omitting `disabled` and `checked` clears disabled & exits controlled lock
    sw.replaceProps({});
    expect(sw.getSnapshot().disabled).toBe(false);
    sw.send({ type: 'TOGGLE' });
    expect(sw.getSnapshot().checked).toBe(false);
    sw.destroy();
  });

  it('P0 #2: commits state & notifies subscribers BEFORE invoking external callbacks and queues re-entrant sends FIFO', () => {
    const order: string[] = [];
    const sw = createSwitchMachine({
      defaultChecked: false,
      onCheckedChange(next) {
        order.push(`callback:${next}:snap=${sw.getSnapshot().checked}`);
        if (next === true) {
          // Synchronous re-entrant send must queue after current commit finishes
          sw.send({ type: 'SET', value: false });
        }
      },
    });

    sw.subscribe((snap) => {
      order.push(`subscriber:${snap.checked}`);
    });

    sw.send({ type: 'TOGGLE' });

    expect(order).toEqual([
      'subscriber:true',
      'callback:true:snap=true',
      'subscriber:false',
      'callback:false:snap=false',
    ]);
    expect(sw.getSnapshot().checked).toBe(false);
    sw.destroy();
  });

  it('P0 #3: cancels stale reset timers on new async ops and ignores in-flight Promises resolving after destroy()', async () => {
    vi.useFakeTimers();
    let resolveFirst!: () => void;
    let resolveSecond!: () => void;
    let callCount = 0;

    const machine = createAsyncActionMachine({
      onAction: () => {
        callCount += 1;
        if (callCount === 1) return new Promise<void>((r) => { resolveFirst = r; });
        return new Promise<void>((r) => { resolveSecond = r; });
      },
      onComplete: (opSeq) => {
        machine.send({ type: 'SCHEDULE_RESET', afterMs: 500, opSeq });
      },
    });

    // Request #1 resolves -> enters completed + schedules 500ms reset
    machine.send({ type: 'TRIGGER' });
    expect(machine.getSnapshot().status).toBe('pending');
    resolveFirst();
    await Promise.resolve();
    expect(machine.getSnapshot().status).toBe('completed');

    // At 250ms, Request #2 starts while Request #1's reset timer is still ticking
    vi.advanceTimersByTime(250);
    machine.send({ type: 'TRIGGER' });
    expect(machine.getSnapshot().status).toBe('pending');

    // Advance past Request #1's original 500ms deadline — MUST NOT reset Request #2!
    vi.advanceTimersByTime(400);
    expect(machine.getSnapshot().status).toBe('pending');

    // Destroy while Request #2 is still in-flight, then resolve Promise -> MUST NOT mutate or fire callbacks
    const onCompleteAfterDestroy = vi.fn();
    machine.patchProps({ onComplete: onCompleteAfterDestroy });
    machine.destroy();
    resolveSecond();
    await Promise.resolve();
    expect(onCompleteAfterDestroy).not.toHaveBeenCalled();

    vi.useRealTimers();
  });

  it('P0 #6 (Presence): interruptible Presence ignores stale EXIT_COMPLETE when reopened mid-exit', () => {
    const dlg = createDialogMachine({ defaultOpen: true, presenceMode: 'animated' });
    expect(dlg.getSnapshot().phase).toBe('open');
    expect(dlg.getSnapshot().present).toBe(true);

    // Begin exit animation
    dlg.send({ type: 'REQUEST_CLOSE', reason: 'close-trigger' });
    const exitingSnap = dlg.getSnapshot();
    expect(exitingSnap.open).toBe(false);
    expect(exitingSnap.present).toBe(true);
    expect(exitingSnap.phase).toBe('exiting');

    // Reopen BEFORE exit animation finishes
    dlg.send({ type: 'OPEN' });
    const enteringSnap = dlg.getSnapshot();
    expect(enteringSnap.open).toBe(true);
    expect(enteringSnap.present).toBe(true);
    expect(enteringSnap.phase).toBe('entering');
    expect(enteringSnap.transitionId).toBeGreaterThan(exitingSnap.transitionId);

    // Late EXIT_COMPLETE carrying stale transitionId MUST be ignored
    dlg.send({ type: 'EXIT_COMPLETE', transitionId: exitingSnap.transitionId });
    expect(dlg.getSnapshot().present).toBe(true);
    expect(dlg.getSnapshot().phase).toBe('entering');

    // Matching ENTER_COMPLETE settles to open
    dlg.send({ type: 'ENTER_COMPLETE', transitionId: enteringSnap.transitionId });
    expect(dlg.getSnapshot().phase).toBe('open');
    dlg.destroy();
  });

  it('validates pure ButtonBehavior and TabsBehavior (skipping disabled items + loop wrap)', () => {
    const onPress = vi.fn();
    const btn = createButtonBehavior({ onPress });
    btn.send({ type: 'PRESS' });
    expect(onPress).toHaveBeenCalledTimes(1);
    btn.destroy();

    const onTab = vi.fn();
    const tabs = createTabsMachine({
      items: [
        { value: 'overview' },
        { value: 'billing', disabled: true },
        { value: 'security' },
      ],
      defaultValue: 'overview',
      onValueChange: onTab,
    });

    tabs.send({ type: 'NAVIGATE', direction: 'next' });
    expect(tabs.getSnapshot().value).toBe('security');
    expect(onTab).toHaveBeenCalledWith('security');

    // Wrap around to first enabled tab
    tabs.send({ type: 'NAVIGATE', direction: 'next' });
    expect(tabs.getSnapshot().value).toBe('overview');
    tabs.destroy();
  });
});
