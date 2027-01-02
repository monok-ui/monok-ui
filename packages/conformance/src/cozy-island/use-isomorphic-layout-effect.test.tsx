import { describe, it, expect, vi, afterEach } from 'vitest';

/**
 * React prints a warning when useLayoutEffect runs on the server.
 *
 * Render once in a DOM-less environment here to confirm layout effects in the library fall back to useEffect.
 * Reset the module registry before asserting so hooks evaluate when window is missing;
 * React and react-dom/server are also dynamically imported after the reset to guarantee the same instance.
 */
describe('useIsomorphicLayoutEffect', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.resetModules();
    });

    it('server rendering does not trigger useLayoutEffect warnings', async () => {
        vi.stubGlobal('window', undefined);
        vi.resetModules();
        const React = (await import('react')).default;
        const { renderToString } = await import('react-dom/server');
        const { useIsomorphicLayoutEffect } = await import('../../../../styles/cozy-island/dist/react/internal/layout-effect.js');
        const Probe = () => {
            useIsomorphicLayoutEffect(() => undefined, []);
            return React.createElement('span', null, 'probe');
        };
        const errors: string[] = [];
        const spy = vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
            errors.push(String(args[0]));
        });
        try {
            renderToString(React.createElement(Probe));
        } finally {
            spy.mockRestore();
        }
        expect(errors.filter((message) => message.includes('useLayoutEffect'))).toEqual([]);
    });
});
