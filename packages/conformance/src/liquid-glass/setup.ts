import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// As an app imports it: the built stylesheet, which `pnpm run build` writes.
const style = document.createElement("style");
style.id = "mk-glass-styles";
style.textContent = readFileSync(resolve(import.meta.dirname, "../../../../styles/liquid-glass/dist/styles.css"), "utf8");
document.head.prepend(style);

afterEach(cleanup);

window.matchMedia ??= (query: string) =>
  ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }) as unknown as MediaQueryList;

// A control rehearses its first lift only where it's laid out, which jsdom
// never says it is.
Element.prototype.getClientRects = () => [new DOMRect()] as unknown as DOMRectList;

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

Element.prototype.setPointerCapture ??= function () {};
Element.prototype.releasePointerCapture ??= function () {};
Element.prototype.hasPointerCapture ??= () => false;

// jsdom's dialog can't be shown as a modal one.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  if (!this.open) return;
  this.open = false;
  this.dispatchEvent(new Event("close"));
};
