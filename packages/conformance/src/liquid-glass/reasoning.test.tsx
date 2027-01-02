import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { Reasoning } from "../../../../styles/liquid-glass/src/react/index.js";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(async () => {
  cleanup();
  await act(() => vi.advanceTimersByTimeAsync(2000));
  vi.useRealTimers();
});

test("plain text heading with no button when there are no children", () => {
  const ref = createRef<HTMLDivElement>();
  const { rerender } = render(<Reasoning ref={ref} streaming data-testid="reasoning" />);
  expect(ref.current).toBe(screen.getByTestId("reasoning"));
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByText("Thinking")).toBeTruthy();

  rerender(<Reasoning duration={3} />);
  expect(screen.getByText("Thought for 3 seconds")).toBeTruthy();

  rerender(<Reasoning duration={1} />);
  expect(screen.getByText("Thought for 1 second")).toBeTruthy();

  // Without duration and without having streamed, seconds is unknown.
  cleanup();
  render(<Reasoning />);
  expect(screen.getByText("Thought about it")).toBeTruthy();
});

test("auto opens while streaming, closes after streaming ends, and stops auto-closing once toggled", async () => {
  const onOpenChange = vi.fn();
  const { rerender } = render(
    <Reasoning streaming onOpenChange={onOpenChange}>
      {"First line\nSecond line"}
    </Reasoning>,
  );

  const btn = screen.getByRole("button", { name: "Thinking" });
  expect(btn.getAttribute("aria-expanded")).toBe("true");
  expect(document.getElementById(btn.getAttribute("aria-controls")!)?.textContent).toBe("First line\nSecond line");

  rerender(
    <Reasoning streaming={false} duration={2} onOpenChange={onOpenChange}>
      {"First line\nSecond line"}
    </Reasoning>,
  );
  expect(screen.getByRole("button", { name: "Thought for 2 seconds" }).getAttribute("aria-expanded")).toBe("true");

  await act(() => vi.advanceTimersByTimeAsync(800));
  expect(screen.getByRole("button", { name: "Thought for 2 seconds" }).getAttribute("aria-expanded")).toBe("false");
  expect(onOpenChange).toHaveBeenLastCalledWith(false);

  // When toggled by the user while streaming, auto-close does not fight them.
  rerender(
    <Reasoning streaming onOpenChange={onOpenChange}>
      Step
    </Reasoning>,
  );
  const trigger = screen.getByRole("button", { name: "Thinking" });
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(trigger);
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(trigger);
  expect(trigger.getAttribute("aria-expanded")).toBe("true");

  rerender(
    <Reasoning streaming={false} duration={4} onOpenChange={onOpenChange}>
      Step
    </Reasoning>,
  );
  await act(() => vi.advanceTimersByTimeAsync(1500));
  expect(screen.getByRole("button", { name: "Thought for 4 seconds" }).getAttribute("aria-expanded")).toBe("true");
});

test("controlled open, custom title, labels, unmount cleanup and server rendering", async () => {
  const onOpenChange = vi.fn();
  const { rerender, unmount } = render(
    <Reasoning open={false} title="Plan" onOpenChange={onOpenChange}>
      Detail
    </Reasoning>,
  );

  const btn = screen.getByRole("button", { name: "Plan" });
  fireEvent.click(btn);
  expect(onOpenChange).toHaveBeenCalledWith(true);
  expect(btn.getAttribute("aria-expanded")).toBe("false");

  rerender(
    <Reasoning streaming auto onOpenChange={onOpenChange}>
      Thinking text
    </Reasoning>,
  );
  rerender(
    <Reasoning streaming={false} auto onOpenChange={onOpenChange}>
      Thinking text
    </Reasoning>,
  );
  unmount();
  await act(() => vi.advanceTimersByTimeAsync(1500));

  const html = renderToString(
    <Reasoning duration={5} defaultOpen labels={{ thoughtFor: (s) => `Pondered ${s}s` }}>
      Notes
    </Reasoning>,
  );
  expect(html).toContain("Pondered 5s");
  expect(html).toContain("Notes");
});
