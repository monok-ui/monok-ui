import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { ToolCall } from "../../../../styles/liquid-glass/src/react/index.js";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

test("heading is plain text without details, and a button with input, output or children", () => {
  const ref = createRef<HTMLDivElement>();
  const { rerender } = render(<ToolCall ref={ref} name="get_weather" status="done" data-testid="tool" />);
  expect(ref.current).toBe(screen.getByTestId("tool"));
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByText("get_weather")).toBeTruthy();
  expect(screen.getByText("Done")).toBeTruthy();
  expect(screen.getByRole("status").textContent).toBe("");

  // null IS shown as JSON, undefined is not.
  rerender(<ToolCall name="get_weather" status="done" input={null} output={{ temp: 22 }} />);
  const trigger = screen.getByRole("button", { name: /get_weather/ });
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(trigger);
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByText("Input")).toBeTruthy();
  expect(screen.getByText("null")).toBeTruthy();
  expect(screen.getByText("Result")).toBeTruthy();
  expect(screen.getByText(/"temp": 22/)).toBeTruthy();

  // children replaces output.
  rerender(
    <ToolCall name="get_weather" title="Weather" status="done" output={{ hidden: true }} defaultOpen>
      <div>Sunny 22°</div>
    </ToolCall>,
  );
  expect(screen.getByText("Sunny 22°")).toBeTruthy();
  expect(screen.queryByText(/hidden/)).toBeNull();
});

test("approval keeps heading non-interactive, shows input and both buttons only when both callbacks exist", () => {
  const onApprove = vi.fn();
  const onDeny = vi.fn();
  const { rerender } = render(
    <ToolCall name="delete_file" status="approval" input={{ path: "/tmp/a" }} onApprove={onApprove} />,
  );

  const statuses = screen.getAllByRole("status");
  expect(statuses[0]!.textContent).toBe("delete_file: Needs your approval");
  expect(screen.queryByRole("button", { name: "Allow" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Don't allow" })).toBeNull();
  expect(screen.getByText(/"path": "\/tmp\/a"/)).toBeTruthy();

  rerender(
    <ToolCall name="delete_file" status="approval" input={{ path: "/tmp/a" }} onApprove={onApprove} onDeny={onDeny} />,
  );
  const allow = screen.getByRole("button", { name: "Allow" });
  const deny = screen.getByRole("button", { name: "Don't allow" });
  expect(screen.queryByRole("button", { name: /delete_file/ })).toBeNull();

  // Second press within 500 ms does nothing.
  fireEvent.click(allow);
  fireEvent.click(deny);
  expect(onApprove).toHaveBeenCalledTimes(1);
  expect(onDeny).toHaveBeenCalledTimes(0);

  act(() => vi.advanceTimersByTime(500));
  fireEvent.click(deny);
  expect(onDeny).toHaveBeenCalledTimes(1);
});

test("moves focus to heading button or root when approval buttons vanish while focused", () => {
  const { rerender } = render(
    <ToolCall
      name="run_cmd"
      status="approval"
      input={{ cmd: "ls" }}
      onApprove={() => {}}
      onDeny={() => {}}
      data-testid="tool"
    />,
  );
  const allow = screen.getByRole("button", { name: "Allow" });
  allow.focus();
  expect(document.activeElement).toBe(allow);

  // With input still present, heading becomes a button and gets focus.
  rerender(<ToolCall name="run_cmd" status="running" input={{ cmd: "ls" }} data-testid="tool" />);
  expect(document.activeElement).toBe(screen.getByRole("button", { name: /run_cmd/ }));

  // Without details, root gets focus via tabIndex={-1}.
  rerender(<ToolCall name="run_cmd" status="approval" onApprove={() => {}} onDeny={() => {}} data-testid="tool" />);
  const deny = screen.getByRole("button", { name: "Don't allow" });
  deny.focus();
  rerender(<ToolCall name="run_cmd" status="denied" data-testid="tool" />);
  expect(document.activeElement).toBe(screen.getByTestId("tool"));
  expect(screen.getByTestId("tool").getAttribute("tabindex")).toBe("-1");
});

test("error shows error text outside the fold and announces name and state", () => {
  render(<ToolCall name="fetch_data" status="error" error="Connection timed out" input={{ url: "https://example.com" }} />);
  expect(screen.getAllByRole("status")[0]!.textContent).toBe("fetch_data: Failed");
  const trigger = screen.getByRole("button", { name: /fetch_data/ });
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  const panel = document.getElementById(trigger.getAttribute("aria-controls")!)!;
  const errEl = screen.getByText("Connection timed out");
  expect(panel.contains(errEl)).toBe(false);
});

test("controlled open and server rendering", () => {
  const onOpenChange = vi.fn();
  render(<ToolCall name="search" status="preparing" input="query" open={false} onOpenChange={onOpenChange} />);
  const trigger = screen.getByRole("button", { name: /search/ });
  fireEvent.click(trigger);
  expect(onOpenChange).toHaveBeenCalledWith(true);
  expect(trigger.getAttribute("aria-expanded")).toBe("false");

  const html = renderToString(<ToolCall name="search" status="done" input={{ q: "cats" }} defaultOpen />);
  expect(html).toContain("search");
  expect(html).toContain("Done");
  expect(html).toContain("cats");
});
