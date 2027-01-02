'use client';

import type { CodeLine, CodeTokenKind } from '@monok-ui/ai/highlight';
import { useHighlight } from '@monok-ui/ai/react';
import React, { useEffect, useRef, useState } from 'react';
import { useMessages } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';

const COLORS = {
    comment: 'var(--mk-island-code-comment)',
    string: '#a8d4a0',
    keyword: '#d4a0e0',
    react: '#e06c75',
    component: '#80c0e0',
    func: '#61afef',
    prop: '#e8c87a',
    jsx: '#f0a870',
    operator: '#d4b896',
    number: '#a8d4a0',
    default: 'var(--mk-island-code-text)',
};

const codeBlockStyle: React.CSSProperties = {
    boxSizing: 'border-box',
    width: '100%',
    margin: 0,
    padding: '20px 24px',
    background: 'var(--mk-island-code-panel)',
    border: '1px solid var(--mk-island-code-frame)',
    borderRadius: 20,
    fontSize: 14,
    lineHeight: 1.7,
    fontFamily: "'SF Mono', 'Fira Code', 'Cascadia Code', Consolas, monospace",
    fontWeight: 600,
    color: 'var(--mk-island-code-text)',
    whiteSpace: 'pre' as const,
    overflow: 'auto' as const,
    tabSize: 4,
};

const highlightJSX = (code: string): React.ReactNode[] => {
    const tokens: { start: number; end: number; color: string }[] = [];

    const addPattern = (regex: RegExp, color: string) => {
        let match;
        const re = new RegExp(regex.source, regex.flags.includes('g') ? regex.flags : regex.flags + 'g');
        while ((match = re.exec(code)) !== null) {
            tokens.push({
                start: match.index,
                end: match.index + match[0].length,
                color,
            });
        }
    };

    addPattern(/\/\*[\s\S]*?\*\//g, COLORS.comment);
    addPattern(/\/\/.*$/gm, COLORS.comment);
    addPattern(/`[^`]*`/g, COLORS.string);
    addPattern(/"[^"]*"/g, COLORS.string);
    addPattern(/'[^']*'/g, COLORS.string);
    addPattern(/<\/?[A-Z][\w.$]*/g, COLORS.jsx);
    addPattern(/<\/?[a-z][\w-]*/g, COLORS.jsx);
    addPattern(/\/?>/g, COLORS.jsx);
    addPattern(
        /\b(React|useState|useEffect|useCallback|useMemo|useRef|useContext|useReducer|useLayoutEffect|useImperativeHandle|useDebugValue|createContext|createElement|cloneElement|Fragment|Suspense|lazy|memo|forwardRef|useId|FC|ReactNode|ReactElement|CSSProperties)\b/g,
        COLORS.react
    );
    addPattern(/\b(true|false)\b/g, COLORS.keyword);
    addPattern(/\b(null|undefined|void|NaN|Infinity)\b/gi, COLORS.keyword);
    addPattern(/\b\d+\.?\d*\b/g, COLORS.number);
    addPattern(
        /\b(import|from|as|export|default|const|let|var|function|return|if|else|for|while|switch|case|break|continue|try|catch|throw|finally|new|typeof|instanceof|async|await|type|interface)\b/gi,
        COLORS.keyword
    );
    addPattern(/\b[A-Z][a-zA-Z0-9_$]*\b/g, COLORS.component);
    addPattern(/\b[a-z][a-zA-Z0-9_$]*\s*(?=\()/g, COLORS.func);
    addPattern(/\b[a-zA-Z_$][\w$]*\s*(?==)/g, COLORS.prop);
    addPattern(/>|===|!==|==|!=|<=|>=|&&|\|\||[+\-*/%=<>!&|^~?:]/g, COLORS.operator);
    addPattern(/[{}[\]();,]/g, COLORS.operator);

    tokens.sort((a, b) => a.start - b.start);

    return renderTokens(code, tokens);
};

// Convert the (start/end/color) token list into colored React nodes.
interface HighlightToken {
    start: number;
    end: number;
    color: string;
    italic?: boolean;
}

const renderTokens = (code: string, tokens: HighlightToken[]): React.ReactNode[] => {
    const result: React.ReactNode[] = [];
    let pos = 0;

    for (const token of tokens) {
        if (token.start < pos) continue;

        if (token.start > pos) {
            result.push(
                <span key={`t${pos}`} style={{ color: COLORS.default }}>
                    {code.slice(pos, token.start)}
                </span>
            );
        }

        result.push(
            <span
                key={`s${token.start}`}
                style={{
                    color: token.color,
                    fontStyle: token.italic ? 'italic' : undefined,
                    fontWeight: token.italic ? 400 : undefined,
                }}
            >
                {code.slice(token.start, token.end)}
            </span>
        );
        pos = token.end;
    }

    if (pos < code.length) {
        result.push(
            <span key={`e${pos}`} style={{ color: COLORS.default }}>
                {code.slice(pos)}
            </span>
        );
    }

    return result;
};

const SHELL_COMMAND = /^\s*(?:npm|yarn|pnpm|npx|node|git|cd|ls|mkdir|rm|cp|mv|skills(?=[ \t]+[\w-]))\b/m;

// Shell command highlighting: leading command name (jsx orange), subcommand (string green), flags (operator brown), comments (italic muted); package names and arguments keep the default color.
const highlightShell = (code: string): React.ReactNode[] => {
    const tokens: HighlightToken[] = [];

    const addPattern = (regex: RegExp, color: string, italic = false) => {
        let match;
        const re = new RegExp(regex.source, regex.flags.includes('g') ? regex.flags : regex.flags + 'g');
        while ((match = re.exec(code)) !== null) {
            tokens.push({
                start: match.index,
                end: match.index + match[0].length,
                color,
                italic,
            });
        }
    };

    addPattern(/\/\/.*$/gm, COLORS.comment, true);
    addPattern(SHELL_COMMAND, COLORS.jsx);
    addPattern(
        /(?<=\s)(install|add|remove|uninstall|run|start|dev|build|test|lint|publish|init|create|exec|global|link|upgrade|update|clone|commit|push|pull|checkout|branch|merge|rebase|status|log|diff)\b/g,
        COLORS.string
    );
    addPattern(/(?<=\s)(-{1,2}[\w-]+)/g, COLORS.operator);

    tokens.sort((a, b) => a.start - b.start);

    return renderTokens(code, tokens);
};

const KIND_COLORS: Record<CodeTokenKind, string | undefined> = {
    plain: undefined,
    keyword: COLORS.keyword,
    string: COLORS.string,
    'string-expression': COLORS.string,
    constant: COLORS.component,
    comment: COLORS.comment,
    function: COLORS.func,
    parameter: COLORS.prop,
    punctuation: COLORS.operator,
    link: COLORS.func,
};

// A line that did not change is not drawn again while the code is still being written.
const Line = React.memo(({ tokens }: { tokens: CodeLine }) => (
    <span>
        {tokens.map((token, i) =>
            KIND_COLORS[token.kind] ? (
                <span key={i} style={{ color: KIND_COLORS[token.kind] }}>
                    {token.text}
                </span>
            ) : (
                token.text
            )
        )}
        {'\n'}
    </span>
));
Line.displayName = 'CodeBlockLine';

export interface CodeBlockProps {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** Source code to highlight. It may still be growing when `language` is set. */
    code: string;
    /** What the code is written in, such as `python`. Shown above it. Without it, the code is read as JSX, TypeScript or shell. */
    language?: string;
    /** Custom styles for the pre element. */
    style?: React.CSSProperties;
    /** Custom class name for the pre element. */
    className?: string;
    /** Whether to show the copy button. Defaults to true. */
    copyable?: boolean;
    /** Called after copying succeeds with the copied code. */
    onCopy?: (code: string) => void;
}

type CopyStatus = 'idle' | 'copied' | 'error';

const copyContent = (t: Messages): Record<CopyStatus, { text: string; label: string }> => ({
    idle: { text: t.copy, label: t.copyCode },
    copied: { text: t.copied, label: t.codeCopied },
    error: { text: t.copyFailed, label: t.codeCopyFailed },
});

const copyText = async (text: string) => {
    if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    try {
        textarea.select();
        const copied = document.execCommand('copy');
        if (!copied) throw new Error('Copy command failed');
    } finally {
        textarea.remove();
    }
};

export const CodeBlock: React.FC<CodeBlockProps> = ({
    messages,
    code, language, style, className, copyable = true, onCopy }) => {
    const t = useMessages(messages);
    const lines = useHighlight(language === undefined ? '' : code, language ?? '');
    const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');
    const resetTimer = useRef<number | undefined>(undefined);

    useEffect(() => () => window.clearTimeout(resetTimer.current), []);

    const handleCopy = async () => {
        window.clearTimeout(resetTimer.current);
        try {
            await copyText(code);
            setCopyStatus('copied');
            onCopy?.(code);
        } catch {
            setCopyStatus('error');
        }
        resetTimer.current = window.setTimeout(() => setCopyStatus('idle'), 2_000);
    };

    const buttonContent = copyContent(t)[copyStatus];
    const copyButtonSpacing = copyable && style?.padding === undefined && style?.paddingRight === undefined;
    const { width, minWidth, maxWidth, margin, marginTop, marginRight, marginBottom, marginLeft, ...preStyle } =
        style ?? {};
    const wrapperStyle: React.CSSProperties = {
        width,
        minWidth,
        maxWidth,
        margin,
        marginTop,
        marginRight,
        marginBottom,
        marginLeft,
    };

    return (
        // Code reads from left to right in every language.
        <div dir="ltr" className="mk-island mk-island-code-block-wrapper" style={wrapperStyle}>
            {language === undefined ? null : <span className="mk-island-code-block-language">{language || t.code}</span>}
            <pre
                {...(language === undefined ? null : { tabIndex: 0, role: 'region', 'aria-label': language || t.code })}
                style={{
                    ...codeBlockStyle,
                    ...(language === undefined ? (copyButtonSpacing ? { paddingInlineEnd: 96 } : null) : { paddingBlockStart: 52 }),
                    ...preStyle,
                }}
                className={className}
            >
                {language !== undefined
                    ? lines.map((tokens, i) => <Line key={i} tokens={tokens} />)
                    : SHELL_COMMAND.test(code)
                      ? highlightShell(code)
                      : highlightJSX(code)}
            </pre>
            {copyable && (
                <button
                    type="button"
                    className="mk-island-code-block-copy-button"
                    aria-label={buttonContent.label}
                    onClick={handleCopy}
                >
                    {buttonContent.text}
                </button>
            )}
        </div>
    );
};

CodeBlock.displayName = 'CodeBlock';
