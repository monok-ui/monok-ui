/**
 * Hides a view from screen readers without hiding it on screen. Android ignores
 * `accessibilityViewIsModal`, so whatever is behind a modal has to be hidden itself.
 */
export const hiddenFromReaders = (hidden: boolean) => ({
  accessibilityElementsHidden: hidden,
  importantForAccessibility: hidden ? 'no-hide-descendants' : 'auto',
});
