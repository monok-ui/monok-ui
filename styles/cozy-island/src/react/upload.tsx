'use client';

import { isImeComposing } from '@monok-ui/dom/normalize';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useMessages } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';
import { CheckIcon, EyeIcon, FileIcon, UploadIcon, XIcon } from 'lucide-react';
import { Progress } from './progress.js';
import type { ProgressProps } from './progress.js';
import { Wave } from './internal/wave.js';
import { createPortal } from 'react-dom';
import { useDialog } from './internal/use-dialog.js';
import { usePortalScope } from './internal/theme-context.js';

/** Status of a single file. */
export type UploadFileStatus = 'uploading' | 'done' | 'error' | 'removed';

/** Display mode of the file list. */
export type UploadListType = 'text' | 'picture' | 'picture-card';

/** How upload progress is displayed: a standalone bar or a background fill on the file item. */
export type UploadProgressType = 'bar' | 'background';

/** Appearance config for upload progress; the percentage is always driven by file status. */
export interface UploadProgressConfig extends Pick<
    ProgressProps,
    'color' | 'wave' | 'animated' | 'showInfo' | 'duration'
> {
    /** Display mode, default bar; background uses the whole file item background as the progress area. */
    type?: UploadProgressType;
}

/** File list item (tracked internally by the component via uid). */
export interface UploadFile {
    /** Unique identifier. */
    uid: string;
    /** File name. */
    name: string;
    /** Size in bytes. */
    size?: number;
    /** MIME type. */
    type?: string;
    /** Upload status, default 'uploading'; reported as 'removed' via onChange when deleted. */
    status?: UploadFileStatus;
    /** Upload progress, 0–100. */
    percent?: number;
    /** Download/server URL (semantically distinct from the thumbnail); provided by a custom/controlled fileList or the server. */
    url?: string;
    /** Thumbnail URL (or the ObjectURL generated automatically by the component for local uploads); takes priority over url when displayed. */
    thumbUrl?: string;
    /** Original File object chosen by the user (even when beforeUpload returns a transformed File, this stays the untransformed original file). */
    originFileObj?: File;
    /** Server response (the response of the action XHR, or the argument passed to onSuccess(resp) by customRequest). */
    response?: unknown;
    /** Failure info (passed when the action XHR errors, or when customRequest calls onError(err)). */
    error?: unknown;
}

/** Set of callbacks received by customRequest. */
export interface UploadCustomRequestOptions {
    /** The file to send. */
    file: File;
    /** Report progress, 0–100. */
    onProgress: (percent: number) => void;
    /** Mark as succeeded, optionally with the server response. */
    onSuccess: (response?: unknown) => void;
    /** Mark as failed, optionally with error info. */
    onError: (error?: unknown) => void;
}

/** Info passed to the onChange callback (file is the file changed this time, fileList is the latest list). */
export interface UploadChangeParam {
    /** File that changed this time. */
    file: UploadFile;
    /** Latest file list (authoritative in controlled mode). */
    fileList: UploadFile[];
    /** Progress event (only present when XHR upload progress advances). */
    event?: ProgressEvent;
}

/** List visibility config (the boolean form is equivalent to `{ showPreviewIcon: true, showRemoveIcon: true }`). */
export interface UploadShowUploadList {
    /** Whether to show the preview icon (in picture-card, clicking the thumbnail triggers onPreview), default true. */
    showPreviewIcon?: boolean;
    /** Whether to show the remove icon, default true. */
    showRemoveIcon?: boolean;
}

export type UploadOnChange = (info: UploadChangeParam) => void;

export interface UploadProps {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** Accepted file types, forwarded to <input accept>, e.g. "image/*" or ".pdf,.png". */
    accept?: string;
    /** Whether multiple selection is supported. */
    multiple?: boolean;
    /**
     * Maximum number of files to upload. Semantics:
     * - `1`: a new file replaces the existing one, and a new selection invalidates the previous unfinished beforeUpload
     * - `>1`: keep the first N among the files that pass validation in selection order; extra new files only trigger onExceed
     * The trigger / add tile remains clickable at all times; consumers decide whether to hide it themselves.
     * `0` or a negative number is treated as unset (unlimited).
     */
    maxCount?: number;
    /** Whether it is disabled. */
    disabled?: boolean;
    /** Whether to select and upload by directory (forwards webkitdirectory; browsers support selecting a whole folder). */
    directory?: boolean;
    /** File list (controlled); once passed, the list is driven entirely externally. */
    fileList?: UploadFile[];
    /** Default file list (uncontrolled). */
    defaultFileList?: UploadFile[];
    /** List form: text file rows / picture with inline thumbnails / picture-card image cards, default 'text'. */
    listType?: UploadListType;
    /** Whether to show the file list, or an object controlling the preview/remove icons separately, default true. */
    showUploadList?: boolean | UploadShowUploadList;
    /** Progress config while uploading; default false keeps the spinner and percentage, passing an object enables bar or background progress. */
    progress?: false | UploadProgressConfig;
    /** Triggered on preview click (picture-card thumbnail or preview icon of a picture/text row image). */
    onPreview?: (file: UploadFile) => void;
    /** Whether to enable the drag-and-drop upload area. */
    drag?: boolean;
    /** Hint text shown below the trigger area. */
    tip?: React.ReactNode;
    /** Custom trigger area content (text / drag); in picture-card, custom icon of the add tile. */
    children?: React.ReactNode;
    /** Hook before upload; returning false (or Promise<false>) skips that file, returning a File (or Promise<File>) uploads that transformed file instead. */
    beforeUpload?: (file: File, fileList: File[]) => boolean | File | Promise<boolean | File>;
    /** Custom upload implementation; takes priority over action (customRequest wins if both are provided). */
    customRequest?: (options: UploadCustomRequestOptions) => void;
    /**
     * Upload URL; when provided, performs a real upload with native XMLHttpRequest (lower priority than customRequest).
     * Also accepts (file) => url or async (file) => Promise<url> (convenient for getting a direct OSS upload signature per file).
     * If the URL is empty, resolution fails, or XHR throws during initialization or send, the file is marked as error.
     */
    action?: string | ((file: File) => string | Promise<string>);
    /** Request method, default POST. */
    method?: 'POST' | 'PUT' | 'PATCH';
    /** Custom request headers appended to the request. */
    headers?: Record<string, string>;
    /** Extra form fields submitted along with the file; also accepts (file) => fields or async (file) => Promise<fields>. */
    data?:
        | Record<string, unknown>
        | ((file: File) => Record<string, unknown> | undefined | Promise<Record<string, unknown> | undefined>);
    /** Field name of the file, default 'file'. */
    name?: string;
    /** Whether to include cross-origin credentials (withCredentials). */
    withCredentials?: boolean;
    /** List change callback (triggered on add/progress/finish/remove), with argument { file, fileList, event? }. */
    onChange?: UploadOnChange;
    /**
     * Triggered when selected files exceed maxCount and are dropped (the component itself drops them silently; use this to tell the user the limit has been reached).
     * Arguments are the list of dropped original Files and the current file list. When maxCount is 1, replacing the old file does not trigger it,
     * while files beyond the limit within the same multi-selection still trigger it.
     */
    onExceed?: (files: File[], fileList: UploadFile[]) => void;
    /** Hook before removal; returning false (or Promise<false>) prevents removal. */
    onRemove?: (file: UploadFile) => boolean | void | Promise<boolean | void>;
    /** Accessible label when there is no visible description. */
    'aria-label'?: string;
    /** Extra class name. */
    className?: string;
    /** Inline style. */
    style?: React.CSSProperties;
}

let uidSeed = 0;
const genUid = () => `mk-island-upload-${Date.now().toString(36)}-${(uidSeed += 1)}`;

/** Normalize the value used for list text and progress bars, ignoring NaN from upload callbacks. */
const clampPercent = (n: number) => {
    // Unknown progress is shown as zero to avoid NaN% or an invalid progress bar width.
    return Number.isNaN(n) ? 0 : Math.max(0, Math.min(100, Math.round(n)));
};

/**
 * Validate a single file against accept (dropped files are not constrained by <input accept>, so they must be filtered here).
 * Same rules as the browser: `.ext` matches extension, `image/*` matches major type, `image/png` matches MIME exactly.
 */
const matchAccept = (file: File, accept?: string): boolean => {
    if (!accept) return true;
    const patterns = accept
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
    if (patterns.length === 0) return true;
    const name = (file.name || '').toLowerCase();
    const mime = (file.type || '').toLowerCase();
    // Some systems drop files without MIME info; match by extension alone in that case to avoid false rejections
    if (!mime) return patterns.some((p) => p.startsWith('.') && name.endsWith(p));
    const baseMime = mime.replace(/\/.*$/, '');
    return patterns.some((p) => {
        if (p.startsWith('.')) return name.endsWith(p);
        if (p.endsWith('/*')) return baseMime === p.replace(/\/.*$/, '');
        return mime === p;
    });
};

/** Format a byte count as B / KB / MB. */
const formatFileSize = (size?: number): string => {
    if (size === undefined || size === null || Number.isNaN(size)) return '';
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / 1024 / 1024).toFixed(1)} MB`;
};

export const Upload: React.FC<UploadProps> = ({
    messages,
    accept,
    multiple = false,
    maxCount,
    disabled = false,
    directory = false,
    fileList,
    defaultFileList,
    listType = 'text',
    showUploadList = true,
    progress = false,
    onPreview,
    drag = false,
    tip,
    children,
    beforeUpload,
    customRequest,
    action,
    method = 'POST',
    headers,
    data,
    name,
    withCredentials,
    onChange,
    onExceed,
    onRemove,
    'aria-label': ariaLabel,
    className,
    style,
}) => {
    const t = useMessages(messages);
    const listVisible = showUploadList !== false;
    const showRemoveIcon = typeof showUploadList === 'object' ? showUploadList.showRemoveIcon !== false : true;
    const showPreviewIcon = typeof showUploadList === 'object' ? showUploadList.showPreviewIcon !== false : true;
    const [innerList, setInnerList] = useState<UploadFile[]>(defaultFileList ?? []);
    const isControlled = fileList !== undefined;
    const list = isControlled ? fileList! : innerList;
    const listRef = useRef(list);
    listRef.current = list;

    const inputRef = useRef<HTMLInputElement>(null);
    const selectionRef = useRef(0);
    const pendingAppend = useRef<Promise<void> | null>(null);
    const [dragging, setDragging] = useState(false);
    const dragDepth = useRef(0);
    const [previewTarget, setPreviewTarget] = useState<UploadFile | null>(null);
    const rootRef = useRef<HTMLDivElement>(null);
    const { dialogRef: previewLayerRef } = useDialog(!!previewTarget, () => setPreviewTarget(null));
    const portalScope = usePortalScope(rootRef, !!previewTarget);

    // uid -> simulated upload timer / component-generated ObjectURL (cleaned up on unmount and removal)
    const timersRef = useRef<Map<string, number>>(new Map());
    const blobUrlsRef = useRef<Map<string, string>>(new Map());
    const xhrRef = useRef<Map<string, XMLHttpRequest>>(new Map());
    // Suspense cleans up layout effects when hiding a subtree, while on a real unmount the DOM may be removed before normal effects run.
    const mountedInput = useRef<HTMLInputElement | null>(null);
    const isMounted = useCallback(() => {
        const input = mountedInput.current;
        return input !== null && (input === inputRef.current || input.isConnected);
    }, []);

    // Image files (with a previewable URL) get a default onPreview: when onPreview is not passed, the component uses its built-in large-image preview overlay.
    // The thumbnail prefers thumbUrl, falling back to url (download/server URL).
    const previewSrc = (file: UploadFile) => file.thumbUrl ?? file.url;
    const isImage = (file: UploadFile) =>
        Boolean(file.type?.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg|bmp|ico)$/i.test(file.name || ''));
    const canPreview = (file: UploadFile) => Boolean(previewSrc(file)) && isImage(file);

    const openPreview = useCallback(
        (file: UploadFile) => {
            if (onPreview) {
                onPreview(file);
                return;
            }
            if (previewSrc(file)) setPreviewTarget(file);
        },
        [onPreview]
    );

    // If the preview target has been removed from the list (deleted / replaced), its ObjectURL has already been revoked,
    // and showing it further would render a broken image — close the overlay directly here.
    useEffect(() => {
        if (!previewTarget) return;
        if (!list.some((f) => f.uid === previewTarget.uid)) setPreviewTarget(null);
    }, [list, previewTarget]);

    // Unified commit entry: updates internal state when uncontrolled, only notifies when controlled (the list is passed back externally).
    // The ref must be updated synchronously within commit: a patchFile immediately following in the same event (such as the first tick of simulated progress)
    // can then read the list containing the new file, instead of reading the old list and wiping out the new file.
    // changed is the file changed this time; event is only passed on XHR progress updates.
    const commit = useCallback(
        (next: UploadFile[], changed?: UploadFile, event?: ProgressEvent) => {
            if (!isMounted()) return;
            listRef.current = next;
            if (!isControlled) setInnerList(next);
            if (changed) onChange?.({ file: changed, fileList: next, event });
        },
        [isControlled, isMounted, onChange]
    );

    // Stop transfer of a single file (simulated progress timer / real XHR) while keeping its ObjectURL.
    // Removal in controlled mode only reaches here: the external fileList may update asynchronously, and revoking early would cause broken images in intermediate frames,
    // so URL release is left to the controlled diff (after external removal actually happens) or component unmount.
    const stopTransfer = useCallback((uid: string) => {
        const timer = timersRef.current.get(uid);
        if (timer !== undefined) {
            window.clearInterval(timer);
            timersRef.current.delete(uid);
        }
        const xhr = xhrRef.current.get(uid);
        if (xhr) {
            xhr.abort();
            xhrRef.current.delete(uid);
        }
    }, []);

    // Stop transfer and release the component-generated ObjectURL.
    // Uncontrolled removal, dropping due to maxCount, external removal in controlled mode, and component unmount all go through here.
    const releaseFile = useCallback(
        (uid: string) => {
            stopTransfer(uid);
            const blobUrl = blobUrlsRef.current.get(uid);
            if (blobUrl) {
                URL.revokeObjectURL(blobUrl);
                blobUrlsRef.current.delete(uid);
            }
        },
        [stopTransfer]
    );

    const isActive = useCallback(
        (uid: string) => isMounted() && listRef.current.some((f) => f.uid === uid),
        [isMounted]
    );

    const patchFile = useCallback(
        (uid: string, patch: Partial<UploadFile>, event?: ProgressEvent) => {
            if (!isActive(uid)) return;
            const next = listRef.current.map((f) => (f.uid === uid ? { ...f, ...patch } : f));
            const changed = next.find((f) => f.uid === uid);
            commit(next, changed, event);
        },
        [commit, isActive]
    );

    const clearTimers = useCallback(() => {
        timersRef.current.forEach((t) => window.clearInterval(t));
        timersRef.current.clear();
        xhrRef.current.forEach((xhr) => xhr.abort());
        xhrRef.current.clear();
        blobUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
        blobUrlsRef.current.clear();
    }, []);

    useEffect(() => {
        mountedInput.current = inputRef.current;
        return () => {
            mountedInput.current = null;
            clearTimers();
        };
    }, [clearTimers]);

    // When an item is removed directly by the outside in controlled mode the component cannot observe it, so diff here once to perform the resource cleanup,
    // otherwise that file's ObjectURL would leak until component unmount (the removed image's blob could not be reclaimed).
    const prevUidsRef = useRef<string[]>([]);
    useEffect(() => {
        const uids = list.map((f) => f.uid);
        if (!isControlled) {
            prevUidsRef.current = uids;
            return;
        }
        const currentUids = new Set(uids);
        prevUidsRef.current.forEach((uid) => {
            if (!currentUids.has(uid)) releaseFile(uid);
        });
        prevUidsRef.current = uids;
    }, [list, isControlled, releaseFile]);

    // Default upload implementation: timer-simulated progress (increments 12%–20% every 220ms, sets done when finished)
    const simulateUpload = useCallback(
        (uid: string) => {
            const timer = window.setInterval(() => {
                const current = listRef.current.find((f) => f.uid === uid);
                const next = (current?.percent ?? 0) + 12 + Math.round(Math.random() * 8);
                if (next >= 100) {
                    window.clearInterval(timer);
                    timersRef.current.delete(uid);
                    patchFile(uid, { percent: 100, status: 'done' });
                } else {
                    patchFile(uid, { percent: next });
                }
            }, 220);
            timersRef.current.set(uid, timer);
            patchFile(uid, { percent: 6 });
        },
        [patchFile]
    );

    // Real upload implementation: submits FormData with XMLHttpRequest when action is present, supporting progress and cancellation.
    // action / data support sync and async (file) => ... function forms, making per-file customization easy (such as fetching an OSS direct-upload signature asynchronously).
    const startRealUpload = useCallback(
        async (file: File, uid: string) => {
            const resolvedAction = typeof action === 'function' ? await action(file) : action;
            if (!isActive(uid)) return;
            if (!resolvedAction) throw new Error('upload action is empty');
            const resolvedData = typeof data === 'function' ? await data(file) : data;
            if (!isActive(uid)) return;

            const form = new FormData();
            form.append(name ?? 'file', file, file.name);
            if (resolvedData) {
                Object.entries(resolvedData).forEach(([key, value]) => {
                    // Pass Blob / File through directly so String() serialization does not corrupt them (other values are converted to strings)
                    if (value instanceof Blob) {
                        form.append(key, value);
                    } else {
                        form.append(key, String(value));
                    }
                });
            }

            const xhr = new XMLHttpRequest();
            xhr.open(method, resolvedAction, true);
            if (withCredentials) xhr.withCredentials = true;
            if (headers) {
                Object.entries(headers).forEach(([key, value]) => xhr.setRequestHeader(key, value));
            }

            xhr.upload.onprogress = (e) => {
                if (xhrRef.current.has(uid) && e.lengthComputable) {
                    patchFile(uid, { status: 'uploading', percent: clampPercent((e.loaded / e.total) * 100) }, e);
                }
            };
            xhr.onload = () => {
                if (!xhrRef.current.delete(uid)) return;
                const ok = xhr.status >= 200 && xhr.status < 300;
                patchFile(
                    uid,
                    ok
                        ? { status: 'done', percent: 100, response: xhr.response }
                        : { status: 'error', percent: 100, error: xhr.response }
                );
            };
            xhr.onerror = () => {
                if (!xhrRef.current.delete(uid)) return;
                patchFile(uid, { status: 'error', percent: 100, error: new Error('network error') });
            };
            xhr.onabort = () => {
                xhrRef.current.delete(uid);
            };
            xhrRef.current.set(uid, xhr);
            xhr.send(form);
        },
        [action, data, headers, method, name, withCredentials, patchFile, isActive]
    );

    const runRequest = useCallback(
        (file: File, uid: string) => {
            if (!isMounted()) return;
            if (customRequest) {
                try {
                    customRequest({
                        file,
                        onProgress: (pct) => patchFile(uid, { percent: clampPercent(pct), status: 'uploading' }),
                        onSuccess: (response) => patchFile(uid, { status: 'done', percent: 100, response }),
                        onError: (error) => patchFile(uid, { status: 'error', percent: 100, error }),
                    });
                } catch (err) {
                    // When a synchronous error is thrown, do not let it bubble up as an unhandled rejection (which would interrupt other files in the same batch);
                    // mark that file as failed directly
                    console.error('[Upload] customRequest threw:', err);
                    patchFile(uid, { status: 'error', percent: 100, error: err });
                }
            } else if (action !== undefined) {
                // When the URL or a request header is invalid, XHR throws directly instead of firing onerror.
                void startRealUpload(file, uid).catch((error: unknown) => {
                    xhrRef.current.delete(uid);
                    patchFile(uid, { status: 'error', percent: 100, error });
                });
            } else {
                simulateUpload(uid);
            }
        },
        [customRequest, action, startRealUpload, patchFile, simulateUpload, isMounted]
    );

    const processSelection = useCallback(
        async (rawFilesIn: File[], limit: number | undefined, previous: Promise<void> | null) => {
            // Single-file replacement takes effect in selection order. Async validation may finish out of order, at which point there is not yet a uid for isActive to check.
            const selection = ++selectionRef.current;
            const isCurrentSelection = () => isMounted() && (limit !== 1 || selection === selectionRef.current);

            const accepted: { file: File; uploadFile: File }[] = [];
            let overflow: File[] = [];
            for (let i = 0; i < rawFilesIn.length; i += 1) {
                const file = rawFilesIn[i]!;
                if (limit !== undefined && accepted.length >= limit) {
                    overflow = rawFilesIn.slice(i);
                    break;
                }
                let uploadFile: File = file;
                if (beforeUpload) {
                    try {
                        const res = await beforeUpload(file, rawFilesIn);
                        if (!isCurrentSelection()) return;
                        if (res === false) continue;
                        if (res instanceof File) uploadFile = res;
                    } catch (err) {
                        if (!isCurrentSelection()) return;
                        // Do not silently swallow errors thrown by the hook itself: otherwise the user selects files with no reaction at all and nothing to diagnose
                        console.error('[Upload] beforeUpload threw, file skipped:', err);
                        continue;
                    }
                }
                accepted.push({ file, uploadFile });
            }

            // Batches may validate concurrently, but remaining slots must be allocated in selection order, and files that fail validation do not take a slot.
            if (previous) await previous;
            if (!isMounted() || !accepted.length) return;
            const current = listRef.current;
            const existing = limit === 1 ? [] : current.slice(0, limit);
            const available = limit === undefined ? accepted.length : Math.max(0, limit - existing.length);
            const excess = accepted.splice(available).map(({ file }) => file);
            const added = accepted.map(({ file, uploadFile }) => {
                const uid = genUid();
                const item: UploadFile = {
                    uid,
                    name: uploadFile.name,
                    size: uploadFile.size,
                    type: uploadFile.type,
                    status: 'uploading',
                    percent: 0,
                    // Keep the original file chosen by the user: if beforeUpload transformed it, the transformed one is uploaded
                    originFileObj: file,
                };
                // Thumbnail URL: automatically generate an ObjectURL for image files (shared by text/picture row preview and picture-card thumbnail),
                // stored in thumbUrl, semantically separate from url (download/server URL).
                if (uploadFile.type.startsWith('image/')) {
                    const url = URL.createObjectURL(uploadFile);
                    blobUrlsRef.current.set(uid, url);
                    item.thumbUrl = url;
                }
                return item;
            });
            const next = [...existing, ...added];
            current.slice(existing.length).forEach((file) => releaseFile(file.uid));
            if (excess.length || overflow.length) onExceed?.([...excess, ...overflow], next);
            if (added.length || existing.length !== current.length) commit(next, added[added.length - 1]);
            added.forEach(({ uid }, i) => runRequest(accepted[i]!.uploadFile, uid));
        },
        [beforeUpload, commit, isMounted, onExceed, releaseFile, runRequest]
    );

    const handleFiles = (rawFiles: File[]) => {
        if (disabled || rawFiles.length === 0) return;
        // When multiple=false only take the first: <input multiple={false}> does not govern dropped files,
        // so multiple dropped files must be truncated here, or single-select semantics would be bypassed.
        // directory (whole-folder selection) counts as multiple selection — truncating would leave the user uploading only the first file in the folder.
        const truncated = multiple || directory ? rawFiles : rawFiles.slice(0, 1);
        // Drag-and-drop cannot bypass accept either: <input accept> only constrains the file picker, so dropped files must be filtered here
        const rawFilesIn = truncated.filter((f) => matchAccept(f, accept));
        if (rawFilesIn.length === 0) return;
        // 0 / negative values are treated as unset
        const limit = maxCount && maxCount > 0 ? maxCount : undefined;
        if (limit === undefined || limit === 1 || (!beforeUpload && !pendingAppend.current)) {
            return processSelection(rawFilesIn, limit, null);
        }
        const pending = processSelection(rawFilesIn, limit, pendingAppend.current);
        pendingAppend.current = pending;
        return pending.finally(() => {
            if (pendingAppend.current === pending) pendingAppend.current = null;
        });
    };

    const handleRemove = useCallback(
        async (file: UploadFile) => {
            if (disabled) return;
            if (onRemove) {
                let ok: boolean | void;
                try {
                    ok = await onRemove(file);
                } catch (err) {
                    console.error('[Upload] onRemove threw, removal blocked:', err);
                    ok = false;
                }
                if (!isMounted() || ok === false) return;
            }
            // In controlled mode only stop the transfer and do not release the ObjectURL here: the external fileList may remove the item asynchronously,
            // and revoking early would point <img> at an invalid URL in intermediate frames (broken image). Release is left to the controlled diff.
            // In uncontrolled mode the component updates the list itself, so release directly.
            if (isControlled) {
                stopTransfer(file.uid);
            } else {
                releaseFile(file.uid);
            }
            // On removal, report this change with status:'removed' (so consumers can coordinate server-side deletion)
            const removedFile: UploadFile = { ...file, status: 'removed' };
            commit(
                listRef.current.filter((f) => f.uid !== file.uid),
                removedFile
            );
        },
        [commit, disabled, isControlled, isMounted, onRemove, releaseFile, stopTransfer]
    );

    const openFilePicker = () => {
        if (disabled) return;
        inputRef.current?.click();
    };

    // ---------- Drag-and-drop: depth counting avoids flicker from child elements entering and leaving ----------
    const onDragEnter = (e: React.DragEvent) => {
        if (!drag || disabled) return;
        e.preventDefault();
        dragDepth.current += 1;
        setDragging(true);
    };
    const onDragLeave = (e: React.DragEvent) => {
        if (!drag || disabled) return;
        e.preventDefault();
        dragDepth.current -= 1;
        if (dragDepth.current <= 0) {
            dragDepth.current = 0;
            setDragging(false);
        }
    };
    const onDragOver = (e: React.DragEvent) => {
        if (!drag || disabled) return;
        e.preventDefault();
    };
    const onDrop = (e: React.DragEvent) => {
        if (!drag || disabled) return;
        e.preventDefault();
        dragDepth.current = 0;
        setDragging(false);
        void handleFiles(Array.from(e.dataTransfer?.files ?? []));
    };

    const wrapperCls = ['mk-island mk-island-upload', disabled && 'mk-island-upload-disabled', className]
        .filter(Boolean)
        .join(' ');

    /** Show progress only while uploading; in cards place the percentage above the bar to fit the fixed width. */
    const renderProgress = (file: UploadFile, inCard = false) => {
        // Finished and failed states are still expressed by the existing status icons, avoiding duplication between the bar and the result status.
        if (progress === false || progress.type === 'background' || (file.status ?? 'uploading') !== 'uploading')
            return null;
        const percent = clampPercent(file.percent ?? 0);
        return (
            <div className={inCard ? 'mk-island-upload-card-progress' : 'mk-island-upload-file-progress'}>
                {inCard && progress?.showInfo !== false && <span className="mk-island-upload-card-percent">{percent}%</span>}
                <Progress
                    {...progress}
                    size="small"
                    percent={percent}
                    showInfo={inCard ? false : progress?.showInfo}
                    aria-label={t.uploadProgress(file.name)}
                />
            </div>
        );
    };

    /** Use the file item background as the progress area; a separate accessibility node would not swallow adjacent action buttons. */
    const renderBackgroundProgress = (file: UploadFile) => {
        // Background mode takes no layout space, so the file name and action entries always keep their original positions.
        if (progress === false || progress.type !== 'background' || (file.status ?? 'uploading') !== 'uploading')
            return null;
        const percent = clampPercent(file.percent ?? 0);
        return (
            <div
                className="mk-island-upload-background-progress"
                role="progressbar"
                aria-label={t.uploadProgress(file.name)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                aria-valuetext={`${percent}%`}
            >
                <div
                    className="mk-island-upload-background-fill"
                    style={{
                        width: `${percent}%`,
                        backgroundColor: progress.color,
                        transitionDuration: `${progress.duration ?? 0.6}s`,
                    }}
                >
                    {progress.wave && <Wave animated={progress.animated !== false && percent > 0 && percent < 100} />}
                </div>
            </div>
        );
    };

    const renderStatus = (file: UploadFile) => {
        const status = file.status ?? 'uploading';
        if (status === 'done') {
            return (
                <span className={`mk-island-upload-status-icon mk-island-upload-status-done`} role="img" aria-label={t.uploadDone}>
                    <CheckIcon color="var(--mk-island-icon-color)" size={16} />
                </span>
            );
        }
        if (status === 'error') {
            return (
                <span className={`mk-island-upload-status-icon mk-island-upload-status-error`} role="img" aria-label={t.uploadFailed}>
                    <XIcon color="var(--mk-island-icon-color)" size={16} />
                </span>
            );
        }
        // 'removed' is only reported in onChange; if a controlled list still keeps the item, it should not show a spinner
        if (status === 'removed') return null;
        if (progress !== false) {
            return progress.type === 'background' && progress.showInfo !== false ? (
                <span className="mk-island-upload-background-percent" aria-hidden="true">
                    {clampPercent(file.percent ?? 0)}%
                </span>
            ) : null;
        }
        return (
            <span className="mk-island-upload-status-icon" role="img" aria-label={t.uploading(clampPercent(file.percent ?? 0))}>
                <span className="mk-island-upload-spinner" aria-hidden="true" />
                <span className="mk-island-upload-percent">{clampPercent(file.percent ?? 0)}%</span>
            </span>
        );
    };

    const renderTextList = () => (
        <ul className="mk-island-upload-text-list">
            {list.map((file) => (
                <li key={file.uid} className={`mk-island-upload-text-item ${file.status === 'error' ? 'mk-island-upload-item-error' : ''}`}>
                    {renderBackgroundProgress(file)}
                    {listType === 'picture' ? (
                        <span className="mk-island-upload-text-thumb">
                            {previewSrc(file) ? (
                                <img className="mk-island-upload-text-thumb-img" src={previewSrc(file)} alt={file.name} />
                            ) : (
                                <FileIcon color="var(--mk-island-icon-color)" size={18} />
                            )}
                        </span>
                    ) : (
                        <span className="mk-island-upload-file-icon">
                            <FileIcon color="var(--mk-island-icon-color)" size={15} />
                        </span>
                    )}
                    <div className="mk-island-upload-file-details">
                        <span className="mk-island-upload-file-name" title={file.name}>
                            {file.name}
                        </span>
                        {renderProgress(file)}
                    </div>
                    {file.size !== undefined && file.size !== null && (
                        <span className="mk-island-upload-file-size">{formatFileSize(file.size)}</span>
                    )}
                    {renderStatus(file)}
                    {showPreviewIcon && canPreview(file) && (
                        <button
                            type="button"
                            className="mk-island-upload-preview-btn"
                            aria-label={t.previewFile(file.name)}
                            disabled={disabled}
                            onClick={() => openPreview(file)}
                        >
                            <EyeIcon color="var(--mk-island-icon-color)" size={16} />
                        </button>
                    )}
                    {showRemoveIcon && (
                        <button
                            type="button"
                            className="mk-island-upload-remove-btn"
                            aria-label={t.removeFile(file.name)}
                            disabled={disabled}
                            onClick={() => void handleRemove(file)}
                        >
                            <XIcon color="var(--mk-island-icon-color)" size={16} />
                        </button>
                    )}
                </li>
            ))}
        </ul>
    );

    const renderPictureList = () => (
        <ul className="mk-island-upload-card-list">
            {listVisible &&
                list.map((file) => {
                    const status = file.status ?? 'uploading';
                    return (
                        <li
                            key={file.uid}
                            className={[
                                'mk-island-upload-card',
                                status === 'error' && 'mk-island-upload-card-error',
                                status === 'done' && 'mk-island-upload-card-done',
                            ]
                                .filter(Boolean)
                                .join(' ')}
                        >
                            {previewSrc(file) ? (
                                <img
                                    className={`mk-island-upload-card-img ${canPreview(file) ? 'mk-island-upload-card-img-previewable' : ''}`}
                                    src={previewSrc(file)}
                                    alt={file.name}
                                    onClick={showPreviewIcon && canPreview(file) ? () => openPreview(file) : undefined}
                                />
                            ) : (
                                <span className="mk-island-upload-card-file-icon">
                                    <FileIcon color="var(--mk-island-icon-color)" size={15} />
                                </span>
                            )}
                            {status === 'uploading' && (
                                <div
                                    className={[
                                        'mk-island-upload-card-mask',
                                        progress !== false &&
                                            progress.type === 'background' &&
                                            'mk-island-upload-card-mask-background',
                                    ]
                                        .filter(Boolean)
                                        .join(' ')}
                                >
                                    {progress === false ? (
                                        <>
                                            <span className="mk-island-upload-spinner" aria-hidden="true" />
                                            <span className="mk-island-upload-percent">{clampPercent(file.percent ?? 0)}%</span>
                                        </>
                                    ) : progress.type === 'background' ? (
                                        <>
                                            {renderBackgroundProgress(file)}
                                            {renderStatus(file)}
                                        </>
                                    ) : (
                                        renderProgress(file, true)
                                    )}
                                </div>
                            )}
                            {status === 'error' && (
                                <span className="mk-island-upload-card-mask">
                                    <XIcon size={22} color="var(--mk-island-status-error)" />
                                </span>
                            )}
                            {showPreviewIcon && canPreview(file) && (
                                <button
                                    type="button"
                                    className="mk-island-upload-card-preview"
                                    aria-label={t.previewFile(file.name)}
                                    disabled={disabled}
                                    onClick={() => openPreview(file)}
                                >
                                    <EyeIcon color="var(--mk-island-icon-color)" size={18} />
                                </button>
                            )}
                            {showRemoveIcon && (
                                <button
                                    type="button"
                                    className="mk-island-upload-card-remove"
                                    aria-label={t.removeFile(file.name)}
                                    disabled={disabled}
                                    onClick={() => void handleRemove(file)}
                                >
                                    <XIcon color="var(--mk-island-icon-color)" size={16} />
                                </button>
                            )}
                        </li>
                    );
                })}
            {/* Always keep the add tile: with maxCount=1 clicking replaces, with >1 when full new files are dropped */}
            <li className="mk-island-upload-card-add">
                <button
                    type="button"
                    className="mk-island-upload-card-add-btn"
                    aria-label={ariaLabel ?? t.upload}
                    onClick={openFilePicker}
                    disabled={disabled}
                >
                    {children ?? <UploadIcon color="var(--mk-island-icon-color)" size={28} />}
                </button>
            </li>
        </ul>
    );

    return (
        <div ref={rootRef} className={wrapperCls} style={style}>
            <input
                ref={inputRef}
                className="mk-island-upload-hidden-input"
                type="file"
                tabIndex={-1}
                accept={accept}
                multiple={multiple}
                disabled={disabled}
                {...(directory ? ({ webkitdirectory: '' } as React.InputHTMLAttributes<HTMLInputElement>) : {})}
                onChange={(e) => {
                    void handleFiles(Array.from(e.target.files ?? []));
                    e.target.value = '';
                }}
            />

            {listType === 'picture-card' ? (
                <>
                    {renderPictureList()}
                    {tip && <div className="mk-island-upload-tip">{tip}</div>}
                </>
            ) : (
                <>
                    {drag ? (
                        <div
                            role="button"
                            tabIndex={disabled ? -1 : 0}
                            aria-label={ariaLabel ?? (children ? t.upload : `${t.upload}. ${t.dropFiles}`)}
                            aria-disabled={disabled || undefined}
                            className={['mk-island-upload-drag-zone', dragging && 'mk-island-upload-drag-active'].filter(Boolean).join(' ')}
                            onClick={openFilePicker}
                            onKeyDown={(e) => {
                                if (!isImeComposing(e) && (e.key === 'Enter' || e.key === ' ')) {
                                    e.preventDefault();
                                    openFilePicker();
                                }
                            }}
                            onDragEnter={onDragEnter}
                            onDragLeave={onDragLeave}
                            onDragOver={onDragOver}
                            onDrop={onDrop}
                        >
                            {children ?? (
                                <>
                                    <span className="mk-island-upload-drag-icon">
                                        <UploadIcon color="var(--mk-island-icon-color)" size={16} />
                                    </span>
                                    <span className="mk-island-upload-drag-text">{t.dropFiles}</span>
                                </>
                            )}
                        </div>
                    ) : (
                        <button
                            type="button"
                            className={children ? 'mk-island-upload-trigger-custom' : 'mk-island-upload-trigger'}
                            aria-label={ariaLabel ?? (children ? t.upload : `${t.upload}. ${t.clickToUpload}`)}
                            onClick={openFilePicker}
                            disabled={disabled}
                        >
                            {children ?? (
                                <>
                                    <UploadIcon color="var(--mk-island-icon-color)" size={18} />
                                    <span>{t.clickToUpload}</span>
                                </>
                            )}
                        </button>
                    )}
                    {tip && <div className="mk-island-upload-tip">{tip}</div>}
                    {listVisible && list.length > 0 && renderTextList()}
                </>
            )}

            {previewTarget &&
                createPortal(
                <div
                    ref={previewLayerRef}
                    {...portalScope}
                    className="mk-island mk-island-upload-preview-layer"
                    role="dialog"
                    aria-modal="true"
                    tabIndex={-1}
                    aria-label={t.previewFile(previewTarget.name)}
                    onClick={() => setPreviewTarget(null)}
                >
                    <img
                        className="mk-island-upload-preview-img"
                        src={previewSrc(previewTarget)}
                        alt={previewTarget.name}
                        onClick={(e) => e.stopPropagation()}
                    />
                    <button
                        type="button"
                        className="mk-island-upload-preview-close"
                        aria-label={t.closePreview}
                        onClick={() => setPreviewTarget(null)}
                    >
                        <XIcon color="var(--mk-island-icon-color)" size={24} />
                    </button>
                </div>,
                    document.body
                )}
        </div>
    );
};

Upload.displayName = 'Upload';
