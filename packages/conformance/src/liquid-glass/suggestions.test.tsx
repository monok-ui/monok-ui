import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";

import { Suggestions, type SuggestionsLabels } from "../../../../styles/liquid-glass/src/react/index.js";

afterEach(cleanup);

test("renders a named group of buttons and selects value or label", () => {
  const onSelect = vi.fn();
  const ref = createRef<HTMLDivElement>();
  render(
    <Suggestions
      ref={ref}
      data-testid="suggestions"
      items={[
        "Summarize this",
        { label: "Short", value: "Write a shorter summary", description: "One paragraph" },
      ]}
      onSelect={onSelect}
    />,
  );

  expect(ref.current).toBe(screen.getByTestId("suggestions"));
  expect(screen.getByRole("group", { name: "Suggestions" })).toBe(ref.current);

  fireEvent.click(screen.getByRole("button", { name: "Summarize this" }));
  expect(onSelect).toHaveBeenLastCalledWith("Summarize this");

  fireEvent.click(screen.getByRole("button", { name: /Short/ }));
  expect(onSelect).toHaveBeenLastCalledWith("Write a shorter summary");
  expect(screen.getByText("One paragraph")).toBeTruthy();
});

test("supports list layout and ignores presses while disabled without losing focus", () => {
  const onSelect = vi.fn();
  // MESSAGES is typed `as const` in shared/messages.ts (outside edit scope), so custom strings need a cast here.
  const { rerender } = render(
    <Suggestions layout="list" items={["One", "Two"]} onSelect={onSelect} labels={{ suggestions: "Prompts" } as unknown as Partial<SuggestionsLabels>} />,
  );
  const group = screen.getByRole("group", { name: "Prompts" });
  expect(group.getAttribute("data-layout")).toBe("list");

  const one = screen.getByRole("button", { name: "One" });
  one.focus();
  expect(document.activeElement).toBe(one);

  rerender(<Suggestions layout="list" disabled items={["One", "Two"]} onSelect={onSelect} />);
  expect(document.activeElement).toBe(one);
  expect(one.getAttribute("aria-disabled")).toBe("true");
  expect(one.hasAttribute("disabled")).toBe(false);

  fireEvent.click(one);
  fireEvent.click(screen.getByRole("button", { name: "Two" }));
  expect(onSelect).not.toHaveBeenCalled();
});

test("renders on the server", () => {
  const html = renderToString(<Suggestions items={["Ask anything"]} onSelect={() => {}} />);
  expect(html).toContain("Suggestions");
  expect(html).toContain("Ask anything");
});
