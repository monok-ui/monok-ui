import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";

import { Disclosure } from "../../../../styles/liquid-glass/src/react/index.js";

afterEach(cleanup);

test("uncontrolled disclosure toggles open and closed and connects heading to panel", () => {
  const onOpenChange = vi.fn();
  const ref = createRef<HTMLDivElement>();
  render(
    <Disclosure ref={ref} title="Details" defaultOpen={false} onOpenChange={onOpenChange} data-testid="root">
      Hidden text
    </Disclosure>,
  );

  expect(ref.current).toBe(screen.getByTestId("root"));
  const trigger = screen.getByRole("button", { name: "Details" });
  const panel = document.getElementById(trigger.getAttribute("aria-controls")!);
  expect(panel).toBeTruthy();
  expect(panel!.textContent).toContain("Hidden text");
  expect(trigger.getAttribute("aria-expanded")).toBe("false");

  fireEvent.click(trigger);
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  expect(onOpenChange).toHaveBeenLastCalledWith(true);

  fireEvent.click(trigger);
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  expect(onOpenChange).toHaveBeenLastCalledWith(false);
});

test("controlled disclosure follows open prop without changing on its own", () => {
  const onOpenChange = vi.fn();
  const { rerender } = render(
    <Disclosure title="More" open={false} onOpenChange={onOpenChange}>
      Body
    </Disclosure>,
  );

  const trigger = screen.getByRole("button", { name: "More" });
  fireEvent.click(trigger);
  expect(onOpenChange).toHaveBeenCalledWith(true);
  expect(trigger.getAttribute("aria-expanded")).toBe("false");

  rerender(
    <Disclosure title="More" open onOpenChange={onOpenChange}>
      Body
    </Disclosure>,
  );
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
});

test("disabled disclosure keeps focus with aria-disabled and ignores presses", () => {
  const onOpenChange = vi.fn();
  render(
    <Disclosure title="Locked" disabled onOpenChange={onOpenChange}>
      Content
    </Disclosure>,
  );

  const trigger = screen.getByRole("button", { name: "Locked" });
  trigger.focus();
  expect(document.activeElement).toBe(trigger);
  expect(trigger.getAttribute("aria-disabled")).toBe("true");
  expect(trigger.hasAttribute("disabled")).toBe(false);

  fireEvent.click(trigger);
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  expect(onOpenChange).not.toHaveBeenCalled();
});

test("renders on the server", () => {
  const html = renderToString(
    <Disclosure title="SSR heading" defaultOpen>
      SSR body
    </Disclosure>,
  );
  expect(html).toContain("SSR heading");
  expect(html).toContain("SSR body");
  expect(html).toContain('aria-expanded="true"');
});
