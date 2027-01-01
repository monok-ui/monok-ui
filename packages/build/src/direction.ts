/**
 * `:dir(rtl)` came to Chrome in version 120. This says the same with attributes: the nearest `dir`
 * decides, down to an `rtl` inside an `ltr` inside an `rtl`. `:where()` keeps it from outranking the
 * rules for the system settings that follow.
 */
const inside = (path: string) => `${path} *:not(${path} [dir=ltr], ${path} [dir=ltr] *)`;
const RTL = `:where([dir=rtl], ${inside('[dir=rtl]')}, ${inside('[dir=rtl] [dir=ltr] [dir=rtl]')})`;

export const withoutDir = (css: string): string => css.replaceAll(':dir(rtl)', RTL);
