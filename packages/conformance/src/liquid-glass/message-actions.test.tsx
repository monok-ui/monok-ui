import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { MessageActions, type MessageActionsLabels } from "../../../../styles/liquid-glass/src/react/index.js";

const originalClipboard = navigator.clipboard;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(async () => {
  cleanup();
  await act(() => vi.advanceTimersByTimeAsync(2500));
  Object.defineProperty(navigator, "clipboard", { value: originalClipboard, configurable: true });
  vi.useRealTimers();
});

test("renders controls in order and omits ones without props", () => {
  const ref = createRef<HTMLDivElement>();
  const { rerender } = render(<MessageActions ref={ref} data-testid="actions" />);
  expect(ref.current).toBe(screen.getByTestId("actions"));
  expect(screen.queryAllByRole("button")).toHaveLength(0);

  rerender(
    <MessageActions
      branch={{ index: 1, count: 3, onChange: () => {} }}
      text="Hello"
      onRegenerate={() => {}}
      onFeedbackChange={() => {}}
    >
      <button type="button">Extra</button>
    </MessageActions>,
  );

  expect(screen.getAllByRole("button").map((b) => b.getAttribute("aria-label") ?? b.textContent)).toEqual([
    "Previous answer",
    "Next answer",
    "Copy",
    "Write it again",
    "Good answer",
    "Bad answer",
    "Extra",
  ]);
  expect(screen.getByText("2 / 3").getAttribute("aria-hidden")).toBe("true");
  expect(screen.getByText("Answer 2 of 3").getAttribute("role")).toBe("status");
});

test("branch hides with one answer, rests at ends with aria-disabled, and moves with stepBranch", () => {
  const onChange = vi.fn();
  const { rerender } = render(<MessageActions branch={{ index: 0, count: 1, onChange }} />);
  expect(screen.queryByRole("button")).toBeNull();

  rerender(<MessageActions branch={{ index: 0, count: 2, onChange }} />);
  const prev = screen.getByRole("button", { name: "Previous answer" });
  const next = screen.getByRole("button", { name: "Next answer" });
  expect(prev.getAttribute("aria-disabled")).toBe("true");
  expect(prev.hasAttribute("disabled")).toBe(false);
  expect(next.hasAttribute("aria-disabled")).toBe(false);

  fireEvent.click(prev);
  expect(onChange).not.toHaveBeenCalled();

  fireEvent.click(next);
  expect(onChange).toHaveBeenCalledWith(1);

  rerender(<MessageActions branch={{ index: 1, count: 2, onChange }} />);
  expect(screen.getByRole("button", { name: "Next answer" }).getAttribute("aria-disabled")).toBe("true");
});

test("copy announces copied or failed for two seconds and handles unmount during timer", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  const onCopy = vi.fn();

  const { unmount } = render(<MessageActions text="Answer text" onCopy={onCopy} />);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Copy" }));
  });

  expect(writeText).toHaveBeenCalledWith("Answer text");
  expect(onCopy).toHaveBeenCalledWith("Answer text");
  expect(screen.getByRole("button", { name: "Copied" })).toBeTruthy();
  expect(screen.getByRole("status").textContent).toBe("Copied");

  await act(() => vi.advanceTimersByTimeAsync(2000));
  expect(screen.getByRole("button", { name: "Copy" })).toBeTruthy();
  expect(screen.getByRole("status").textContent).toBe("");

  writeText.mockRejectedValueOnce(new Error("denied"));
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Copy" }));
  });
  expect(screen.getByRole("button", { name: "Could not copy" })).toBeTruthy();
  expect(screen.getByRole("status").textContent).toBe("Could not copy");

  unmount();
  await act(() => vi.advanceTimersByTimeAsync(2500));
});

test("rating supports uncontrolled toggle and controlled feedback", () => {
  const onFeedbackChange = vi.fn();
  const { rerender } = render(<MessageActions defaultFeedback="up" onFeedbackChange={onFeedbackChange} />);
  const good = screen.getByRole("button", { name: "Good answer" });
  const bad = screen.getByRole("button", { name: "Bad answer" });
  expect(good.getAttribute("aria-pressed")).toBe("true");
  expect(bad.getAttribute("aria-pressed")).toBe("false");

  fireEvent.click(good);
  expect(onFeedbackChange).toHaveBeenLastCalledWith(null);
  expect(good.getAttribute("aria-pressed")).toBe("false");

  fireEvent.click(bad);
  expect(onFeedbackChange).toHaveBeenLastCalledWith("down");
  expect(bad.getAttribute("aria-pressed")).toBe("true");

  rerender(<MessageActions feedback="up" onFeedbackChange={onFeedbackChange} />);
  expect(good.getAttribute("aria-pressed")).toBe("true");
  fireEvent.click(bad);
  expect(onFeedbackChange).toHaveBeenLastCalledWith("down");
  expect(good.getAttribute("aria-pressed")).toBe("true");
});

test("disabled rests regenerate and branch only, leaving copy and rating active", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  const onRegenerate = vi.fn();
  const onBranch = vi.fn();
  const onFeedbackChange = vi.fn();

  render(
    <MessageActions
      disabled
      text="Hi"
      onRegenerate={onRegenerate}
      onFeedbackChange={onFeedbackChange}
      branch={{ index: 1, count: 3, onChange: onBranch }}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Previous answer" }));
  fireEvent.click(screen.getByRole("button", { name: "Next answer" }));
  fireEvent.click(screen.getByRole("button", { name: "Write it again" }));
  expect(onBranch).not.toHaveBeenCalled();
  expect(onRegenerate).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Write it again" }).getAttribute("aria-disabled")).toBe("true");

  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Copy" }));
  });
  expect(writeText).toHaveBeenCalledWith("Hi");

  fireEvent.click(screen.getByRole("button", { name: "Good answer" }));
  expect(onFeedbackChange).toHaveBeenCalledWith("up");
});

test("renders custom labels and works on the server", () => {
  const html = renderToString(
    <MessageActions
      text="Copy me"
      onRegenerate={() => {}}
      branch={{ index: 0, count: 2, onChange: () => {} }}
      // MESSAGES is typed `as const` in shared/messages.ts (outside edit scope), so custom strings need a cast here.
      labels={{ copy: "Duplicate", regenerate: "Redo", answerOf: (i: number, n: number) => `Draft ${i}/${n}` } as unknown as Partial<MessageActionsLabels>}
    />,
  );
  expect(html).toContain("Duplicate");
  expect(html).toContain("Redo");
  expect(html).toContain("Draft 1/2");
});
