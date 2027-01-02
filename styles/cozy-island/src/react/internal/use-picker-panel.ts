import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useFloatingPanel } from './use-floating-panel.js';
import { useIsomorphicLayoutEffect } from './layout-effect.js';

// Keep consistent with the .panel exit transition of DatePicker and TimePicker.
const CLOSE_ANIMATION_MS = 200;

export function usePickerPanel(open: boolean, onClose: () => void) {
    const [visible, setVisible] = useState(false);
    const [closing, setClosing] = useState(false);
    const closePanel = useCallback(() => setClosing(true), []);
    const { triggerRef, layerRef, renderPanel, onBlur } = useFloatingPanel(open, closePanel);
    const hasPanel = Boolean(renderPanel);
    const onCloseRef = useRef(onClose);
    useIsomorphicLayoutEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useIsomorphicLayoutEffect(() => {
        if (!hasPanel) {
            setVisible(false);
            setClosing(false);
            return;
        }
        const frame = requestAnimationFrame(() => setVisible(true));
        return () => cancelAnimationFrame(frame);
    }, [hasPanel]);

    useIsomorphicLayoutEffect(() => {
        // Exiting buttons are still inside the Portal; if they stayed in the Tab order, a picker at the end of a form would trap focus inside the panel.
        layerRef.current?.toggleAttribute('inert', closing);
    }, [closing, layerRef]);

    useEffect(() => {
        if (!closing || !open) return;
        const timer = window.setTimeout(() => {
            setClosing(false);
            onCloseRef.current();
        }, CLOSE_ANIMATION_MS);
        return () => window.clearTimeout(timer);
    }, [closing, open]);

    // The Portal sits at the end of the container, so Tab should move in the order trigger, panel buttons, next field.
    const onKeyDownCapture = (event: KeyboardEvent<HTMLDivElement>) => {
        const trigger = triggerRef.current;
        const layer = layerRef.current;
        if (!trigger || !layer || event.key !== 'Tab' || closing) return;
        if (event.shiftKey && event.target === trigger) {
            // Out of the Tab order at once, as the focus moves on with this very key.
            layer.setAttribute('inert', '');
            closePanel();
            return;
        }
        const lastTrigger = trigger.querySelector('button') ?? trigger;
        const buttons = [...layer.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')].filter((el) => el.tabIndex >= 0);
        if (!buttons.length) return;
        // A dialog around the trigger keeps Tab inside itself, and the panel is not in it: every step is made here.
        const index = buttons.indexOf(event.target as HTMLButtonElement);
        if (index === buttons.length - 1 && !event.shiftKey) {
            lastTrigger.focus({ preventScroll: true });
            closePanel();
            return;
        }
        if (index < 0 && (event.shiftKey || event.target !== lastTrigger) && !layer.contains(event.target as Node)) return;
        event.preventDefault();
        (event.shiftKey ? (buttons[index - 1] ?? lastTrigger) : buttons[index + 1]!).focus();
    };

    return { triggerRef, renderPanel, visible, closing, closePanel, onBlur, onKeyDownCapture };
}
