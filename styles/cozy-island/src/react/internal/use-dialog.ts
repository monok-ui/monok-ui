import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { getOverlayManager } from '@monok-ui/dom/overlay-manager';
import { useIsomorphicLayoutEffect } from './layout-effect.js';

/**
 * How often the dialog around has gone onto the page's overlay stack, or 0 while it is on its way
 * there. Effects run from the inside out, so a dialog inside it waits, and goes on again after it,
 * to end up above it.
 */
export const DialogContext = createContext(1);

/**
 * Puts a modal dialog on the overlay stack all works share for as long as it is open: it takes and
 * returns the focus, keeps Tab inside, holds the page still and hears Escape when it is on top.
 * The dialog has to be portaled straight into `<body>`.
 */
export function useDialog(open: boolean, onClose?: () => void) {
    const id = useId();
    const around = useContext(DialogContext);
    const dialogRef = useRef<HTMLDivElement>(null);
    const closeRef = useRef(onClose);
    const wanted = useRef(false);
    const release = useRef<(() => void) | null>(null);
    const [turn, setTurn] = useState(1);
    const [registered, setRegistered] = useState(false);

    useIsomorphicLayoutEffect(() => {
        closeRef.current = onClose;
    }, [onClose]);

    const register = useCallback(() => {
        if (release.current || !dialogRef.current) return;
        release.current = getOverlayManager().register({
            id,
            contentEl: dialogRef.current,
            onRequestClose: () => closeRef.current?.(),
        });
        setTurn((count) => count + 1);
    }, [id]);
    const leave = useCallback(() => {
        release.current?.();
        release.current = null;
    }, []);

    // Not a layout effect: a Drawer stays in the page as it closes, and React would put the focus back into it.
    useEffect(() => {
        if (!open || !around) return;
        wanted.current = true;
        register();
        setRegistered(true);
        return () => {
            wanted.current = false;
            leave();
            setRegistered(false);
        };
    }, [open, around, register, leave]);

    // Suspense hides what it holds without ending effects such as the one above, only layout effects.
    // The page must not stay held by a dialog nobody sees.
    useIsomorphicLayoutEffect(() => {
        if (wanted.current) register();
        return leave;
    }, [register, leave]);

    /** Whether a click on the backdrop is meant for this dialog, and did not just close a popup over it. */
    const ownsPress = () => {
        const pressed = getOverlayManager().getPointerDownLayerId?.() ?? null;
        return pressed === null || pressed === id;
    };

    return { dialogRef, depth: open && !registered ? 0 : turn, ownsPress };
}
