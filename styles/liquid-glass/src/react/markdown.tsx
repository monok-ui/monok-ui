"use client";

import { safeUrl } from "@monok-ui/ai";
import type { MarkdownInline, MarkdownListItem, MarkdownNode } from "@monok-ui/ai/markdown";
import { useMarkdown } from "@monok-ui/ai/react";
import { createElement, forwardRef, memo, type ForwardRefExoticComponent, type HTMLAttributes, type ReactNode, type RefAttributes } from "react";

import { MESSAGES } from "../shared/messages.js";
import { CodeBlock } from "./code-block.js";
import { cx } from "./internal/cx.js";

export interface MarkdownSource {
  /** The number the text points at it with: `1` for `[1]`. */
  id: string;
  /** Its name, for the link. */
  title?: string;
  /** Where the link leads. */
  url?: string;
}

export interface MarkdownCode {
  /** The code itself. */
  text: string;
  /** As written after the fence, in lower case. Empty with none. */
  language: string;
  /** False while its end hasn't arrived: a diagram is better drawn once it has. */
  complete: boolean;
}

export type MarkdownLabels = Pick<typeof MESSAGES, "table" | "taskDone" | "taskOpen" | "source">;

export interface MarkdownProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The whole text so far. */
  text: string;
  /** More is coming: marks that are half written are completed or held back. */
  streaming?: boolean;
  /** What `[1]` in the text points at. Without one, and with no address in the text, it stays as written. */
  sources?: readonly MarkdownSource[];
  /**
   * Shows pictures. They are links by default: a picture is loaded by itself, so an address that
   * someone slipped into the text could send what was said to a stranger.
   */
  images?: boolean;
  /** Draws a code block its own way, such as a formula or a diagram. `undefined` leaves it as it is. Keep it the same function between renders. */
  renderCode?: (code: MarkdownCode) => ReactNode | undefined;
  /** Changes or removes (null) an address. Unsafe ones are gone already. */
  transformUrl?: (url: string, kind: "link" | "image") => string | null;
  /** The level its largest heading has on the page. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Replaces built-in text of this component. */
  labels?: Partial<MarkdownLabels>;
}

interface View extends Pick<MarkdownProps, "sources" | "images" | "renderCode" | "labels"> {
  headingLevel: number;
}

const OUT = { target: "_blank", rel: "noopener noreferrer" };

function inline(nodes: readonly MarkdownInline[], view: View): ReactNode[] {
  return nodes.map((node, i) => {
    switch (node.type) {
      case "text":
        // The number of a source stays on the line of the word before it.
        return nodes[i + 1]?.type === "citation" ? node.text.replace(/ $/, "\u00a0") : node.text;
      case "strong":
      case "em":
      case "del":
        return createElement(node.type, { key: i }, inline(node.children, view));
      case "code":
        return <code key={i}>{node.text}</code>;
      case "break":
        return <br key={i} />;
      case "link":
        return <a key={i} href={node.href} title={node.title} {...(/^#/.test(node.href) ? null : OUT)}>{inline(node.children, view)}</a>;
      case "image":
        return view.images ? (
          <img key={i} src={node.src} alt={node.alt} title={node.title} loading="lazy" referrerPolicy="no-referrer" />
        ) : (
          <a key={i} href={node.src} {...OUT}>{node.alt || node.src}</a>
        );
      case "citation": {
        const source = view.sources?.find((known) => known.id === node.id);
        // A source may come from a model or a tool, like the text.
        const url = (source?.url && safeUrl(source.url)) || node.href;
        if (!source && !url) return `[${node.id}]`;
        const label = (view.labels?.source ?? MESSAGES.source)(node.id, source?.title);
        return url ? (
          <a key={i} className="mk-glass-citation" href={url} title={source?.title} aria-label={label} {...OUT}>{node.id}</a>
        ) : (
          <span key={i} className="mk-glass-citation" role="img" title={source?.title} aria-label={label}>{node.id}</span>
        );
      }
    }
  });
}

function item({ checked, children }: MarkdownListItem, i: number, view: View): ReactNode {
  const label = { ...MESSAGES, ...view.labels };
  return (
    <li key={i} data-task={checked === undefined ? undefined : ""}>
      {checked === undefined ? null : (
        <input type="checkbox" className="mk-glass-checkbox" checked={checked} disabled readOnly aria-label={checked ? label.taskDone : label.taskOpen} />
      )}
      {checked === undefined ? children.map((node, at) => block(node, at, view)) : <div>{children.map((node, at) => block(node, at, view))}</div>}
    </li>
  );
}

function block(node: MarkdownNode, key: number, view: View): ReactNode {
  switch (node.type) {
    case "paragraph":
      return node.tight ? <span key={key}>{inline(node.children, view)}</span> : <p key={key}>{inline(node.children, view)}</p>;
    case "heading":
      return createElement(`h${Math.min(6, view.headingLevel + node.depth - 1)}`, { key, "data-depth": node.depth }, inline(node.children, view));
    case "code": {
      const own = view.renderCode?.({ text: node.text, language: node.language, complete: node.complete });
      return own === undefined ? <CodeBlock key={key} code={node.text} language={node.language} /> : <div key={key}>{own}</div>;
    }
    case "list":
      return node.ordered ? (
        <ol key={key} start={node.start}>{node.items.map((entry, i) => item(entry, i, view))}</ol>
      ) : (
        <ul key={key}>{node.items.map((entry, i) => item(entry, i, view))}</ul>
      );
    case "quote":
      return <blockquote key={key}>{node.children.map((child, i) => block(child, i, view))}</blockquote>;
    case "table":
      return (
        <div key={key} className="mk-glass-markdown-table" tabIndex={0} role="group" aria-label={view.labels?.table ?? MESSAGES.table}>
          <table>
            <thead>
              <tr>{node.header.map((cell, i) => <th key={i} scope="col" data-align={node.align[i] ?? undefined}>{inline(cell, view)}</th>)}</tr>
            </thead>
            <tbody>
              {node.rows.map((row, at) => <tr key={at}>{row.map((cell, i) => <td key={i} data-align={node.align[i] ?? undefined}>{inline(cell, view)}</td>)}</tr>)}
            </tbody>
          </table>
        </div>
      );
    case "rule":
      return <hr key={key} />;
  }
}

// What's finished isn't drawn again while the rest is being written.
const Block = /* @__PURE__ */ memo(function Block({ node, ...view }: View & { node: MarkdownNode }) {
  return <>{block(node, 0, view)}</>;
});

/** Text of a model, written in Markdown, which may still be growing. HTML in it is shown as text. */
export const Markdown: ForwardRefExoticComponent<MarkdownProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  MarkdownProps
>(function Markdown({ text, streaming = false, sources, images, renderCode, transformUrl, headingLevel = 3, labels, className, ...props }, ref) {
  const blocks = useMarkdown(text, { streaming, transformUrl });
  return (
    <div ref={ref} className={cx("mk-glass mk-glass-markdown", className)} {...props}>
      {blocks.map(({ key, node }) => (
        <Block key={key} node={node} sources={sources} images={images} renderCode={renderCode} headingLevel={headingLevel} labels={labels} />
      ))}
    </div>
  );
});
