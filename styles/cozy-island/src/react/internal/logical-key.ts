/** The key pressed, with left and right swapped where text runs right to left: right always means next. */
export function logicalKey({ key, currentTarget }: { key: string; currentTarget: Element }): string {
    if ((key !== 'ArrowLeft' && key !== 'ArrowRight') || getComputedStyle(currentTarget).direction !== 'rtl') return key;
    return key === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
}
