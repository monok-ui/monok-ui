import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { Dialog, Tooltip } from "../../../../styles/liquid-glass/src/react/index.js";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(async () => {
  cleanup();
  await act(() => vi.advanceTimersByTimeAsync(2000));
  vi.useRealTimers();
});

test("shows on mouse or pen hover after delay, stays when hovering the tooltip, hides 120 ms after leaving", async () => {
  const onEnter = vi.fn();
  const onLeave = vi.fn();
  render(
    <Tooltip title="Helpful note" delay={250}>
      <button type="button" onPointerEnter={onEnter} onPointerLeave={onLeave}>
        Info
      </button>
    </Tooltip>,
  );

  const btn = screen.getByRole("button", { name: "Info" });
  expect(screen.queryByRole("tooltip")).toBeNull();

  fireEvent.pointerEnter(btn, { pointerType: "mouse" });
  expect(onEnter).toHaveBeenCalledTimes(1);
  await act(() => vi.advanceTimersByTimeAsync(249));
  expect(screen.queryByRole("tooltip")).toBeNull();

  await act(() => vi.advanceTimersByTimeAsync(1));
  const tip = screen.getByRole("tooltip");
  expect(tip.textContent).toBe("Helpful note");
  expect(tip.parentElement).toBe(document.body);
  expect(btn.getAttribute("aria-describedby")).toBe(tip.id);

  // Moving onto the tooltip cancels closing.
  fireEvent.pointerLeave(btn, { pointerType: "mouse" });
  expect(onLeave).toHaveBeenCalledTimes(1);
  await act(() => vi.advanceTimersByTimeAsync(80));
  fireEvent.pointerEnter(tip, { pointerType: "mouse" });
  await act(() => vi.advanceTimersByTimeAsync(300));
  expect(screen.getByRole("tooltip")).toBe(tip);

  fireEvent.pointerLeave(tip, { pointerType: "mouse" });
  await act(() => vi.advanceTimersByTimeAsync(119));
  expect(screen.getByRole("tooltip")).toBe(tip);
  await act(() => vi.advanceTimersByTimeAsync(1));
  expect(screen.queryByRole("tooltip")).toBeNull();
  expect(btn.hasAttribute("aria-describedby")).toBe(false);

  // Pen also opens it.
  fireEvent.pointerEnter(btn, { pointerType: "pen" });
  await act(() => vi.advanceTimersByTimeAsync(250));
  expect(screen.getByRole("tooltip")).toBeTruthy();
});

test("touch never opens it, and press, blur and scroll hide it at once", async () => {
  const onDown = vi.fn();
  const onBlur = vi.fn();
  render(
    <Tooltip title="Details" delay={100}>
      <button type="button" onPointerDown={onDown} onBlur={onBlur}>
        Action
      </button>
    </Tooltip>,
  );

  const btn = screen.getByRole("button", { name: "Action" });
  fireEvent.pointerEnter(btn, { pointerType: "touch" });
  await act(() => vi.advanceTimersByTimeAsync(500));
  expect(screen.queryByRole("tooltip")).toBeNull();

  // Press hides immediately.
  fireEvent.pointerEnter(btn, { pointerType: "mouse" });
  await act(() => vi.advanceTimersByTimeAsync(100));
  expect(screen.getByRole("tooltip")).toBeTruthy();
  fireEvent.pointerDown(btn, { pointerType: "mouse" });
  expect(onDown).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("tooltip")).toBeNull();

  // Scroll hides immediately.
  fireEvent.pointerEnter(btn, { pointerType: "mouse" });
  await act(() => vi.advanceTimersByTimeAsync(100));
  expect(screen.getByRole("tooltip")).toBeTruthy();
  fireEvent.scroll(window);
  expect(screen.queryByRole("tooltip")).toBeNull();

  // Blur hides immediately.
  fireEvent.pointerEnter(btn, { pointerType: "mouse" });
  await act(() => vi.advanceTimersByTimeAsync(100));
  expect(screen.getByRole("tooltip")).toBeTruthy();
  fireEvent.blur(btn);
  expect(onBlur).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("tooltip")).toBeNull();
});

test("keyboard focus-visible shows it at once; Escape closes only the tooltip inside a Dialog", async () => {
  const matches = Element.prototype.matches;
  const spy = vi.spyOn(Element.prototype, "matches").mockImplementation(function (this: Element, selector: string) {
    if (selector === ":focus-visible") return true;
    return matches.call(this, selector);
  });

  const onOpenChange = vi.fn();
  render(
    <Dialog open onOpenChange={onOpenChange} title="Settings">
      <Tooltip title="Save changes">
        <button type="button">Save</button>
      </Tooltip>
    </Dialog>,
  );

  const btn = screen.getByRole("button", { name: "Save" });
  fireEvent.focus(btn);
  expect(screen.getByRole("tooltip").textContent).toBe("Save changes");

  fireEvent.keyDown(btn, { key: "Escape" });
  expect(screen.queryByRole("tooltip")).toBeNull();
  expect(onOpenChange).not.toHaveBeenCalled();
  expect(screen.getByRole("dialog", { name: "Settings" })).toBeTruthy();

  // Now Escape closes the dialog itself.
  fireEvent.keyDown(btn, { key: "Escape" });
  expect(onOpenChange).toHaveBeenCalledWith(false);

  spy.mockRestore();
});

test("preserves child ref, chains aria-describedby, and omits it when title matches aria-label", async () => {
  const ref = createRef<HTMLButtonElement>();
  render(
    <>
      <p id="hint">Extra hint</p>
      <Tooltip title="More info" delay={0}>
        <button ref={ref} type="button" aria-describedby="hint">
          Open
        </button>
      </Tooltip>
      <Tooltip title="Copy" delay={0}>
        <button type="button" aria-label="Copy">
          Icon
        </button>
      </Tooltip>
    </>,
  );

  const openBtn = screen.getByRole("button", { name: "Open" });
  expect(ref.current).toBe(openBtn);
  fireEvent.pointerEnter(openBtn, { pointerType: "mouse" });
  await act(() => vi.advanceTimersByTimeAsync(0));
  const tip = screen.getByRole("tooltip");
  expect(openBtn.getAttribute("aria-describedby")).toBe(`hint ${tip.id}`);
  fireEvent.blur(openBtn);
  expect(openBtn.getAttribute("aria-describedby")).toBe("hint");

  const copyBtn = screen.getByRole("button", { name: "Copy" });
  fireEvent.pointerEnter(copyBtn, { pointerType: "mouse" });
  await act(() => vi.advanceTimersByTimeAsync(0));
  expect(screen.getByRole("tooltip").textContent).toBe("Copy");
  expect(copyBtn.hasAttribute("aria-describedby")).toBe(false);
});

test("carries theme and direction to the portal and flips placement when there is no room", async () => {
  const innerHeight = window.innerHeight;
  const innerWidth = window.innerWidth;
  Object.defineProperty(window, "innerHeight", { value: 400, configurable: true });
  Object.defineProperty(window, "innerWidth", { value: 300, configurable: true });

  render(
    <div data-theme="dark" dir="rtl">
      <Tooltip title="Tip" placement="top" delay={0}>
        <button type="button">Trigger</button>
      </Tooltip>
    </div>,
  );

  const btn = screen.getByRole("button", { name: "Trigger" });
  vi.spyOn(btn, "getBoundingClientRect").mockReturnValue(new DOMRect(10, 4, 80, 30));
  fireEvent.pointerEnter(btn, { pointerType: "mouse" });
  await act(() => vi.advanceTimersByTimeAsync(0));

  const tip = screen.getByRole("tooltip");
  expect(tip.getAttribute("data-theme")).toBe("dark");
  expect(tip.getAttribute("dir")).toBe("rtl");
  expect(tip.getAttribute("data-placement")).toBe("bottom");
  expect(parseFloat(tip.style.left)).toBeGreaterThanOrEqual(8);
  expect(parseFloat(tip.style.top)).toBeGreaterThanOrEqual(8);

  Object.defineProperty(window, "innerHeight", { value: innerHeight, configurable: true });
  Object.defineProperty(window, "innerWidth", { value: innerWidth, configurable: true });
});

test("unmounting with a running timer does not leak, and server rendering succeeds", async () => {
  const { unmount } = render(
    <Tooltip title="Pending" delay={500}>
      <button type="button">Hover me</button>
    </Tooltip>,
  );

  fireEvent.pointerEnter(screen.getByRole("button", { name: "Hover me" }), { pointerType: "mouse" });
  unmount();
  await act(() => vi.advanceTimersByTimeAsync(1000));
  expect(screen.queryByRole("tooltip")).toBeNull();

  const html = renderToString(
    <Tooltip title="Server tip">
      <button type="button">SSR</button>
    </Tooltip>,
  );
  expect(html).toContain("SSR");
  expect(html).not.toContain("role=\"tooltip\"");
});
