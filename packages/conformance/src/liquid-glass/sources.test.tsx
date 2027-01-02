import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";

import { Sources } from "../../../../styles/liquid-glass/src/react/index.js";

afterEach(cleanup);

test("renders nothing when sources list is empty", () => {
  const { container } = render(<Sources sources={[]} />);
  expect(container.firstChild).toBeNull();
});

test("renders heading, safe external links, non-links for unsafe urls, and no third-party images", () => {
  const ref = createRef<HTMLDivElement>();
  const { container } = render(
    <Sources
      ref={ref}
      defaultOpen
      data-testid="sources"
      sources={[
        { id: "1", title: "Docs", url: "https://www.example.com/guide", description: "Getting started" },
        { id: "2", url: "https://monok.dev/spec" },
        { id: "3", title: "Unsafe", url: "javascript:alert(1)", description: "Should not link" },
        { id: "4", title: "Local note" },
      ]}
    />,
  );

  expect(ref.current).toBe(screen.getByTestId("sources"));
  expect(screen.getByRole("button", { name: "4 sources" }).getAttribute("aria-expanded")).toBe("true");
  expect(container.querySelectorAll("img")).toHaveLength(0);

  const links = screen.getAllByRole("link");
  expect(links).toHaveLength(2);
  expect(links[0]!.getAttribute("href")).toBe("https://www.example.com/guide");
  expect(links[0]!.getAttribute("target")).toBe("_blank");
  expect(links[0]!.getAttribute("rel")).toBe("noopener noreferrer");
  expect(links[0]!.textContent).toContain("Docs");
  expect(links[0]!.textContent).toContain("example.com");
  expect(links[0]!.textContent).toContain("Getting started");

  expect(links[1]!.getAttribute("href")).toBe("https://monok.dev/spec");
  expect(links[1]!.textContent).toContain("monok.dev");

  const unsafe = screen.getByText("Unsafe");
  expect(unsafe.closest("a")).toBeNull();
  const note = screen.getByText("Local note");
  expect(note.closest("a")).toBeNull();
});

test("supports controlled open, custom title, labels, and server rendering", () => {
  const onOpenChange = vi.fn();
  const { rerender } = render(
    <Sources sources={[{ id: "1", title: "Ref" }]} open={false} onOpenChange={onOpenChange} />,
  );

  const btn = screen.getByRole("button", { name: "1 source" });
  fireEvent.click(btn);
  expect(onOpenChange).toHaveBeenCalledWith(true);
  expect(btn.getAttribute("aria-expanded")).toBe("false");

  rerender(<Sources sources={[{ id: "1", title: "Ref" }]} title="References" open />);
  expect(screen.getByRole("button", { name: "References" }).getAttribute("aria-expanded")).toBe("true");

  const html = renderToString(
    <Sources sources={[{ id: "1", title: "SSR source", url: "https://example.org" }]} defaultOpen />,
  );
  expect(html).toContain("1 source");
  expect(html).toContain("SSR source");
});
