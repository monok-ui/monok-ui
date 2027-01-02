'use client';

import { safeUrl } from '@monok-ui/ai';
import type { MarkdownInline, MarkdownNode } from '@monok-ui/ai/markdown';
import { useMarkdown } from '@monok-ui/ai/react';
import { CheckIcon } from 'lucide-react';
import React from 'react';
import type { Messages } from '../shared/messages.js';
import { CodeBlock } from './code-block.js';
import { classNames } from './internal/class-names.js';
import { useMessages } from './internal/messages.js';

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
    /** As written after the fence, in lower case. Empty without one. */
    language: string;
    /** False while its end has not arrived. A diagram is better drawn once it has. */
    complete: boolean;
}

export interface MarkdownProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
    /** The whole text so far. */
    text: string;
    /** More is coming: half-written marks are completed or held back. */
    streaming?: boolean;
    /** What `[1]` in the text points at. Without one, and with no address in the text, it stays as written. */
    sources?: readonly MarkdownSource[];
    /**
     * Shows pictures. They are links by default: a picture is loaded by itself, so an address that
     * someone slipped into the text could send what was said to a stranger.
     */
    images?: boolean;
    /** Draws a code block its own way, such as a formula. `undefined` leaves it as it is. Keep it the same function between renders. */
    renderCode?: (code: MarkdownCode) => React.ReactNode | undefined;
    /** Changes or removes (null) an address. Unsafe ones are gone already. */
    transformUrl?: (url: string, kind: 'link' | 'image') => string | null;
    /** The level its largest heading has on the page. */
    headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
}

interface View extends Pick<MarkdownProps, 'sources' | 'images' | 'renderCode'> {
    headingLevel: number;
    t: Messages;
}

const OUT = { target: '_blank', rel: 'noopener noreferrer' };

const inline = (nodes: readonly MarkdownInline[], view: View): React.ReactNode[] =>
    nodes.map((node, i) => {
        switch (node.type) {
            case 'text':
                // The number of a source stays on the line of the word before it.
                return nodes[i + 1]?.type === 'citation' ? node.text.replace(/ $/, '\u00a0') : node.text;
            case 'strong':
            case 'em':
            case 'del':
                return React.createElement(node.type, { key: i }, inline(node.children, view));
            case 'code':
                return <code key={i}>{node.text}</code>;
            case 'break':
                return <br key={i} />;
            case 'link':
                return (
                    <a key={i} href={node.href} title={node.title} {...(node.href.startsWith('#') ? null : OUT)}>
                        {inline(node.children, view)}
                    </a>
                );
            case 'image':
                return view.images ? (
                    <img key={i} src={node.src} alt={node.alt} title={node.title} loading="lazy" referrerPolicy="no-referrer" />
                ) : (
                    <a key={i} href={node.src} {...OUT}>
                        {node.alt || node.src}
                    </a>
                );
            case 'citation': {
                const source = view.sources?.find((known) => known.id === node.id);
                // A source may come from a model or a tool, like the text.
                const url = (source?.url && safeUrl(source.url)) || node.href;
                if (!source && !url) return `[${node.id}]`;
                const shared = { className: 'mk-island-markdown-citation', title: source?.title, 'aria-label': view.t.source(node.id, source?.title) };
                return url ? (
                    <a key={i} href={url} {...OUT} {...shared}>
                        {node.id}
                    </a>
                ) : (
                    <span key={i} role="img" {...shared}>
                        {node.id}
                    </span>
                );
            }
        }
    });

const block = (node: MarkdownNode, key: number, view: View): React.ReactNode => {
    switch (node.type) {
        case 'paragraph':
            return node.tight ? <span key={key}>{inline(node.children, view)}</span> : <p key={key}>{inline(node.children, view)}</p>;
        case 'heading':
            return React.createElement(
                `h${Math.min(6, view.headingLevel + node.depth - 1)}`,
                { key, 'data-depth': node.depth },
                inline(node.children, view)
            );
        case 'code': {
            const own = view.renderCode?.({ text: node.text, language: node.language, complete: node.complete });
            return own === undefined ? (
                <CodeBlock key={key} code={node.text} language={node.language} messages={view.t} />
            ) : (
                <div key={key}>{own}</div>
            );
        }
        case 'list': {
            const items = node.items.map(({ checked, children }, i) => {
                const content = children.map((child, at) => block(child, at, view));
                if (checked === undefined) return <li key={i}>{content}</li>;
                return (
                    <li key={i} data-task="">
                        <span className="mk-island-markdown-task" role="img" data-done={checked ? '' : undefined} aria-label={checked ? view.t.taskDone : view.t.taskOpen}>
                            {checked && <CheckIcon size={12} strokeWidth={4} aria-hidden />}
                        </span>
                        <div>{content}</div>
                    </li>
                );
            });
            return node.ordered ? (
                <ol key={key} start={node.start}>
                    {items}
                </ol>
            ) : (
                <ul key={key}>{items}</ul>
            );
        }
        case 'quote':
            return <blockquote key={key}>{node.children.map((child, i) => block(child, i, view))}</blockquote>;
        case 'table':
            return (
                <div key={key} className="mk-island-markdown-table" tabIndex={0} role="group" aria-label={view.t.table}>
                    <table>
                        <thead>
                            <tr>
                                {node.header.map((cell, i) => (
                                    <th key={i} scope="col" data-align={node.align[i] ?? undefined}>
                                        {inline(cell, view)}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {node.rows.map((row, at) => (
                                <tr key={at}>
                                    {row.map((cell, i) => (
                                        <td key={i} data-align={node.align[i] ?? undefined}>
                                            {inline(cell, view)}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            );
        case 'rule':
            return <hr key={key} />;
    }
};

// What is finished is not drawn again while the rest is being written.
const Block = React.memo(({ node, ...view }: View & { node: MarkdownNode }) => <>{block(node, 0, view)}</>);
Block.displayName = 'MarkdownBlock';

/** Text of a model, written in Markdown, which may still be growing. HTML in it is shown as text. */
export const Markdown = React.forwardRef<HTMLDivElement, MarkdownProps>(
    ({ text, streaming = false, sources, images, renderCode, transformUrl, headingLevel = 3, messages, className, ...rest }, ref) => {
        const t = useMessages(messages);
        const blocks = useMarkdown(text, { streaming, transformUrl });
        return (
            <div ref={ref} className={classNames('mk-island mk-island-markdown', className)} {...rest}>
                {blocks.map(({ key, node }) => (
                    <Block key={key} node={node} sources={sources} images={images} renderCode={renderCode} headingLevel={headingLevel} t={t} />
                ))}
            </div>
        );
    }
);

Markdown.displayName = 'Markdown';
