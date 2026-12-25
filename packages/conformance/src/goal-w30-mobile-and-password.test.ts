import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { describe, expect, it, vi } from 'vitest';
import { createPullRefreshMachine, evaluatePasswordStrength } from '@monok-ui/core';
import { BackTop, PasswordStrengthMeter, ReadMore } from '@monok-ui/react';
import { MkPasswordStrengthMeter, MkReadMore } from '@monok-ui/vue';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Wave 30: PasswordStrength, PullRefresh FSM, ReadMore & BackTop', () => {
  it('evaluates password strength deterministically and caps common passwords', () => {
    expect(evaluatePasswordStrength('').score).toBe(0);
    expect(evaluatePasswordStrength('password').score).toBeLessThanOrEqual(1);
    expect(evaluatePasswordStrength('password').checks.notCommon).toBe(false);
    const strong = evaluatePasswordStrength('Str0ng!Pass#2026');
    expect(strong.score).toBe(4);
    expect(strong.level).toBe('very-strong');
    expect(strong.meterInput.value).toBe(100);
  });

  it('transitions PullRefresh FSM across pulling -> armed -> refreshing -> done', () => {
    const onRefresh = vi.fn();
    const pr = createPullRefreshMachine({ thresholdPx: 60, damping: 0.5, onRefresh });
    pr.send({ type: 'PULL', rawDistancePx: 80 }); // damped = 40
    expect(pr.getSnapshot().phase).toBe('pulling');
    pr.send({ type: 'RELEASE' });
    expect(pr.getSnapshot().phase).toBe('idle');
    expect(onRefresh).not.toHaveBeenCalled();

    pr.send({ type: 'PULL', rawDistancePx: 140 }); // damped = 70 >= 60
    expect(pr.getSnapshot().phase).toBe('armed');
    pr.send({ type: 'RELEASE' });
    expect(pr.getSnapshot().phase).toBe('refreshing');
    expect(onRefresh).toHaveBeenCalledTimes(1);

    pr.send({ type: 'RESOLVE' });
    expect(pr.getSnapshot().phase).toBe('done');
    pr.send({ type: 'RESET' });
    expect(pr.getSnapshot().phase).toBe('idle');
    pr.destroy();
  });

  it('renders React DOM (ReadMore toggle, PasswordStrengthMeter, BackTop) and Vue SSR cleanly', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const onScrollTop = vi.fn();

    act(() => {
      root.render(
        React.createElement(
          React.Fragment,
          null,
          React.createElement(ReadMore, { text: 'Long description copy for testing clamp toggle.' }),
          React.createElement(PasswordStrengthMeter, { password: 'Abc123!@#XYZ' }),
          React.createElement(BackTop, { onScrollTop })
        )
      );
    });

    const toggle = container.querySelector('[data-scope="read-more"] button') as HTMLButtonElement;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    act(() => {
      toggle.click();
    });
    expect(toggle.getAttribute('aria-expanded')).toBe('true');

    expect(container.querySelector('[data-scope="password-strength"]')?.getAttribute('data-level')).toBe('very-strong');
    const bt = container.querySelector('[data-scope="back-top"]') as HTMLButtonElement;
    act(() => {
      bt.click();
    });
    expect(onScrollTop).toHaveBeenCalledTimes(1);

    const vueHtml = await renderToString(
      createSSRApp({
        render() {
          return h('div', [
            h(MkReadMore, { text: 'Vue text clamp sample' }),
            h(MkPasswordStrengthMeter, { password: 'weak' }),
          ]);
        },
      })
    );
    expect(vueHtml).toContain('aria-expanded="false"');
    expect(vueHtml).toContain('data-scope="password-strength"');

    act(() => root.unmount());
    container.remove();
  });
});
