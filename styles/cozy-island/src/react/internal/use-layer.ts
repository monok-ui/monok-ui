import { useEffect, useId, useRef, type RefObject } from 'react';
import { getOverlayManager } from '@monok-ui/dom/overlay-manager';

/**
 * Puts a popup on the overlay stack all works share for as long as it is open, so that Escape and
 * a press outside reach the topmost one only, and a modal under it leaves it within reach.
 * A popup moves the focus itself.
 */
export function useLayer(
    open: boolean,
    content: RefObject<HTMLElement | null>,
    anchor: RefObject<HTMLElement | null>,
    close: () => void,
    closeOnOutsidePointer = false
): void {
    const id = useId();
    const closeRef = useRef(close);
    useEffect(() => {
        closeRef.current = close;
    });
    useEffect(() => {
        if (!open) return;
        return getOverlayManager().register({
            id,
            contentEl: content.current,
            anchorEl: anchor.current,
            modal: false,
            trapFocus: false,
            lockScroll: false,
            restoreFocus: false,
            closeOnOutsidePointer,
            onRequestClose: () => closeRef.current(),
        });
    }, [id, open, content, anchor, closeOnOutsidePointer]);
}
