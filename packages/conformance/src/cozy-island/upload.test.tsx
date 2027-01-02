import { StrictMode, Suspense, useState } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { deferred, setup } from './utils';
import { Upload, UploadFile } from '@monok-ui/cozy-island/react/upload';

const makeFile = (name: string, type = 'text/plain', size = 1024) => new File(['x'.repeat(size)], name, { type });

// jsdom lacks createObjectURL / revokeObjectURL (needed by picture-card preview)
beforeEach(() => {
    Object.defineProperty(window.URL, 'createObjectURL', {
        configurable: true,
        writable: true,
        value: vi.fn(() => 'blob:mock-url'),
    });
    Object.defineProperty(window.URL, 'revokeObjectURL', {
        configurable: true,
        writable: true,
        value: vi.fn(),
    });
    vi.useFakeTimers();
});

afterEach(() => {
    vi.useRealTimers();
});

const pickFiles = (input: HTMLElement, files: File[]) => {
    fireEvent.change(input, { target: { files } });
};

// function forms of action / data are awaited (may be async signatures), so XHR is only created in a microtask;
// these cases must wait one microtask tick before asserting.
const pickFilesAsync = async (input: HTMLElement, files: File[]) => {
    await act(async () => {
        fireEvent.change(input, { target: { files } });
    });
};

const getInput = (container: HTMLElement) => container.querySelector(`.mk-island-upload-hidden-input`) as HTMLInputElement;

describe('Upload', () => {
    describe('trigger & picker', () => {
        it('renders the default trigger and forwards aria-label to it', () => {
            render(<Upload aria-label="Upload an avatar" />);
            const trigger = screen.getByRole('button', { name: 'Upload an avatar' });
            expect(trigger).toBeInTheDocument();
            expect(trigger).toHaveTextContent('Click to upload');
        });

        it('opens the hidden file input on trigger click', () => {
            const { container } = render(<Upload />);
            const input = getInput(container);
            const clickSpy = vi.spyOn(input, 'click');
            fireEvent.click(screen.getByRole('button', { name: 'Upload files. Click to upload' }));
            expect(clickSpy).toHaveBeenCalledTimes(1);
        });

        it('disabled upload ignores trigger clicks', () => {
            const { container } = render(<Upload disabled />);
            const input = getInput(container);
            const clickSpy = vi.spyOn(input, 'click');
            fireEvent.click(screen.getByRole('button', { name: 'Upload files. Click to upload' }));
            expect(clickSpy).not.toHaveBeenCalled();
        });

        it('renders drag zone when drag=true and supports drop', () => {
            const onChange = vi.fn();
            render(<Upload drag onChange={onChange} />);
            expect(screen.getByText('Click or drop files here')).toBeInTheDocument();
            const zone = screen.getByRole('button', { name: 'Upload files. Click or drop files here' });
            fireEvent.drop(zone, { dataTransfer: { files: [makeFile('drop.txt')] } });
            // onChange fires at least twice: add + first simulated progress tick; the last one should contain drop.txt
            const lastList = (onChange.mock.calls.at(-1)![0] as { fileList: Array<{ name: string }> }).fileList;
            expect(lastList.some((f) => f.name === 'drop.txt')).toBe(true);
        });

        it('renders custom children as the text trigger content', () => {
            render(<Upload>Upload an avatar</Upload>);
            expect(screen.getByText('Upload an avatar')).toBeInTheDocument();
            expect(screen.queryAllByText('Click to upload').length).toBe(0);
        });

        it('renders custom children in the picture-card add tile', () => {
            render(
                <Upload listType="picture-card">
                    <em>+</em>
                </Upload>
            );
            expect(screen.getByLabelText('Upload files')).toContainElement(screen.getByText('+'));
        });

        it('renders custom children in the drag zone', () => {
            render(
                <Upload drag>
                    <strong>Drop files here</strong>
                </Upload>
            );
            expect(screen.getByText('Drop files here')).toBeInTheDocument();
            expect(screen.queryByText('Click or drop files here')).not.toBeInTheDocument();
        });
    });

    describe('file list (text)', () => {
        it('adds a file with uploading status, then marks done after simulated progress', async () => {
            const onChange = vi.fn();
            const { container } = render(<Upload onChange={onChange} />);
            pickFiles(getInput(container), [makeFile('a.png', 'image/png', 2048)]);

            // appears in the list immediately with status uploading
            expect(screen.getByText('a.png')).toBeInTheDocument();
            expect(screen.getByText('2.0 KB')).toBeInTheDocument();
            expect((onChange.mock.calls[0]![0] as { fileList: UploadFile[] }).fileList).toHaveLength(1);

            // simulated progress finishes -> done
            await act(async () => {
                vi.advanceTimersByTime(3000);
            });
            const finalList = (onChange.mock.calls.at(-1)![0] as { fileList: Array<Record<string, unknown>> }).fileList;
            expect(finalList[0]!.status).toBe('done');
            expect(finalList[0]!.percent).toBe(100);
            expect(screen.getByLabelText('Uploaded')).toBeInTheDocument();
        });

        it('multiple=true adds several files at once', () => {
            const onChange = vi.fn();
            const { container } = render(<Upload multiple onChange={onChange} />);
            pickFiles(getInput(container), [makeFile('a.txt'), makeFile('b.txt'), makeFile('c.txt')]);
            expect((onChange.mock.calls[0]![0] as { fileList: UploadFile[] }).fileList).toHaveLength(3);
        });

        it('truncates selections beyond maxCount, keeping the earliest ones', () => {
            const onChange = vi.fn();
            const { container } = render(<Upload maxCount={2} multiple onChange={onChange} />);
            const input = getInput(container);
            pickFiles(input, [makeFile('a.txt'), makeFile('b.txt'), makeFile('c.txt')]);
            // excess files are truncated, keeping the earliest two (slice(0, maxCount))
            const list = (onChange.mock.calls[0]![0] as { fileList: Array<{ name: string }> }).fileList;
            expect(list).toHaveLength(2);
            expect(list.map((f) => f.name)).toEqual(['a.txt', 'b.txt']);
        });

        it('beforeUpload=false skips the file entirely', async () => {
            const onChange = vi.fn();
            const { container } = render(
                <Upload beforeUpload={(file) => file.name !== 'blocked.txt'} onChange={onChange} />
            );
            // beforeUpload is awaited, so wrap in act to let microtasks settle
            await act(async () => {
                pickFiles(getInput(container), [makeFile('ok.txt'), makeFile('blocked.txt')]);
            });
            const list = (onChange.mock.calls.at(-1)![0] as { fileList: Array<{ name: string }> }).fileList;
            expect(list).toHaveLength(1);
            expect(list[0]!.name).toBe('ok.txt');
        });

        it('beforeUpload promise rejection skips the file', async () => {
            const onChange = vi.fn();
            // component logs hook errors via console.error, silence them to avoid noisy test output
            const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
            const { container } = render(
                <Upload
                    beforeUpload={async () => {
                        throw new Error('reject');
                    }}
                    onChange={onChange}
                />
            );
            await act(async () => {
                pickFiles(getInput(container), [makeFile('x.txt')]);
            });
            expect(onChange).not.toHaveBeenCalled();
            expect(spy).toHaveBeenCalledTimes(1);
            spy.mockRestore();
        });

        it('beforeUpload returning a File uploads the transformed file', async () => {
            const onChange = vi.fn();
            const renamed = new File(['data'], 'renamed.txt', { type: 'text/plain' });
            const { container } = render(<Upload beforeUpload={() => renamed} onChange={onChange} />);
            await act(async () => {
                pickFiles(getInput(container), [makeFile('original.txt')]);
            });
            const list = (onChange.mock.calls.at(-1)![0] as { fileList: Array<{ name: string }> }).fileList;
            expect(list[0]!.name).toBe('renamed.txt');
        });

        it('beforeUpload async returning a File uploads the transformed file', async () => {
            const onChange = vi.fn();
            const renamed = new File(['data'], 'async-renamed.txt', { type: 'text/plain' });
            const { container } = render(
                <Upload multiple beforeUpload={async (f) => (f.name === 'a.txt' ? renamed : f)} onChange={onChange} />
            );
            await act(async () => {
                pickFiles(getInput(container), [makeFile('a.txt'), makeFile('b.txt')]);
            });
            const names = (onChange.mock.calls.at(-1)![0] as { fileList: Array<{ name: string }> }).fileList.map(
                (f) => f.name
            );
            expect(names).toContain('async-renamed.txt');
            expect(names).toContain('b.txt');
        });

        it('remove button deletes the item (and clears the simulated timer)', async () => {
            const onChange = vi.fn();
            const { container } = render(<Upload onChange={onChange} />);
            pickFiles(getInput(container), [makeFile('a.txt')]);
            fireEvent.click(screen.getByLabelText('Remove a.txt'));
            expect((onChange.mock.calls.at(-1)![0] as { fileList: UploadFile[] }).fileList).toHaveLength(0);
        });

        it('onRemove=false prevents removal', async () => {
            const onChange = vi.fn();
            const { container } = render(<Upload onRemove={() => false} onChange={onChange} />);
            pickFiles(getInput(container), [makeFile('keep.txt')]);
            fireEvent.click(screen.getByLabelText('Remove keep.txt'));
            expect((onChange.mock.calls.at(-1)![0] as { fileList: UploadFile[] }).fileList).toHaveLength(1);
        });

        it('shows error state when customRequest reports onError', () => {
            const onChange = vi.fn();
            const { container } = render(
                <Upload customRequest={({ onError }) => onError(new Error('boom'))} onChange={onChange} />
            );
            pickFiles(getInput(container), [makeFile('bad.txt')]);
            const list = (onChange.mock.calls.at(-1)![0] as { fileList: Array<{ status: string }> }).fileList;
            expect(list[0]!.status).toBe('error');
            expect(screen.getByLabelText('Upload failed')).toBeInTheDocument();
        });

        it('customRequest onProgress/onSuccess drive the status', () => {
            let api: { onProgress: (n: number) => void; onSuccess: () => void } | null = null;
            const onChange = vi.fn();
            const { container } = render(
                <Upload
                    customRequest={(options) => {
                        api = options;
                    }}
                    onChange={onChange}
                />
            );
            pickFiles(getInput(container), [makeFile('u.txt')]);
            act(() => api!.onProgress(40));
            const afterProgress = (onChange.mock.calls.at(-1)![0] as { fileList: Array<{ percent: number }> }).fileList;
            expect(afterProgress[0]!.percent).toBe(40);
            act(() => api!.onSuccess());
            const afterSuccess = (onChange.mock.calls.at(-1)![0] as { fileList: Array<{ status: string }> }).fileList;
            expect(afterSuccess[0]!.status).toBe('done');
        });
    });

    describe('selects files asynchronously', () => {
        beforeEach(() => {
            vi.useRealTimers();
        });

        it.each(['done first', 'done last'])('with maxCount=1 old selection validation %s and only uploads the new selection', async (order) => {
            const user = setup();
            const first = deferred<boolean>();
            const second = deferred<boolean>();
            const onChange = vi.fn();
            const customRequest = vi.fn();
            const { container } = render(
                <Upload
                    maxCount={1}
                    beforeUpload={(file) => (file.name === 'a.png' ? first.promise : second.promise)}
                    customRequest={customRequest}
                    onChange={onChange}
                />
            );
            const input = getInput(container);
            await user.upload(input, makeFile('a.png', 'image/png'));
            const latest = makeFile('b.txt');
            await user.upload(input, latest);
            if (order === 'done first') await act(async () => first.resolve(true));
            await act(async () => second.resolve(true));
            if (order === 'done last') await act(async () => first.resolve(true));
            expect(customRequest).toHaveBeenCalledOnce();
            expect(customRequest.mock.calls[0]![0].file).toBe(latest);
            expect(onChange).toHaveBeenCalledOnce();
            expect(screen.getByText('b.txt')).toBeInTheDocument();
            expect(screen.queryByText('a.png')).not.toBeInTheDocument();
            expect(URL.createObjectURL).not.toHaveBeenCalled();
        });

        it('keeps existing files when the new selection fails validation and does not restore superseded pending files', async () => {
            const user = setup();
            const first = deferred<boolean>();
            const customRequest = vi.fn();
            const { container } = render(
                <Upload
                    maxCount={1}
                    defaultFileList={[{ uid: 'saved', name: 'saved.txt', status: 'done' }]}
                    beforeUpload={(file) => (file.name === 'a.txt' ? first.promise : false)}
                    customRequest={customRequest}
                />
            );
            await user.upload(getInput(container), makeFile('a.txt'));
            await user.upload(getInput(container), makeFile('b.txt'));
            await act(async () => first.resolve(true));
            expect(screen.getByText('saved.txt')).toBeInTheDocument();
            expect(customRequest).not.toHaveBeenCalled();
        });

        it('unmounts while waiting in queue without generating thumbnails or starting uploads for pending files', async () => {
            const user = setup();
            const first = deferred<boolean>();
            const customRequest = vi.fn();
            const onChange = vi.fn();
            const { container, unmount } = render(
                <Upload
                    maxCount={2}
                    beforeUpload={(file) => (file.name === 'a.txt' ? first.promise : true)}
                    customRequest={customRequest}
                    onChange={onChange}
                />
            );
            await user.upload(getInput(container), makeFile('a.txt'));
            await user.upload(getInput(container), makeFile('b.png', 'image/png'));
            unmount();
            await act(async () => first.resolve(true));
            expect(URL.createObjectURL).not.toHaveBeenCalled();
            expect(customRequest).not.toHaveBeenCalled();
            expect(onChange).not.toHaveBeenCalled();
        });

        it('when appending multiple files a later selection does not cancel files still being validated', async () => {
            const user = setup();
            const first = deferred<boolean>();
            const customRequest = vi.fn();
            const { container } = render(
                <Upload
                    maxCount={2}
                    beforeUpload={(file) => (file.name === 'a.txt' ? first.promise : true)}
                    customRequest={customRequest}
                />
            );
            await user.upload(getInput(container), makeFile('a.txt'));
            await user.upload(getInput(container), makeFile('b.txt'));
            await act(async () => first.resolve(true));
            expect(customRequest).toHaveBeenCalledTimes(2);
            expect(customRequest.mock.calls.map(([request]) => request.file.name)).toEqual(['a.txt', 'b.txt']);
            expect(screen.getByText('a.txt')).toBeInTheDocument();
            expect(screen.getByText('b.txt')).toBeInTheDocument();
        });

        it.each([true, false])('with one slot left the validation result of the first-selected file is %s, allocating slots in selection order', async (valid) => {
            const user = setup();
            const first = deferred<boolean>();
            const a = makeFile('a.txt');
            const b = makeFile('b.png', 'image/png');
            const beforeUpload = vi.fn((file: File) => (file === a ? first.promise : true));
            const customRequest = vi.fn();
            const onExceed = vi.fn();
            const onChange = vi.fn();
            const { container } = render(
                <Upload
                    maxCount={2}
                    defaultFileList={[{ uid: 'saved', name: 'saved.txt', status: 'done' }]}
                    beforeUpload={beforeUpload}
                    customRequest={customRequest}
                    onChange={onChange}
                    onExceed={onExceed}
                />
            );
            await user.upload(getInput(container), a);
            await user.upload(getInput(container), b);
            expect(beforeUpload).toHaveBeenCalledTimes(2);
            expect(customRequest).not.toHaveBeenCalled();
            expect(URL.createObjectURL).not.toHaveBeenCalled();

            await act(async () => first.resolve(valid));
            expect(customRequest).toHaveBeenCalledOnce();
            expect(customRequest.mock.calls[0]![0].file).toBe(valid ? a : b);
            expect(onChange).toHaveBeenCalledOnce();
            const list = onChange.mock.calls[0]![0].fileList;
            expect(list.map((file: UploadFile) => file.name)).toEqual(['saved.txt', valid ? 'a.txt' : 'b.png']);
            if (valid) {
                expect(onExceed).toHaveBeenCalledWith([b], list);
                expect(URL.createObjectURL).not.toHaveBeenCalled();
            } else {
                expect(onExceed).not.toHaveBeenCalled();
            }
        });
    });

    describe('controlled mode', () => {
        it('renders fileList from props and does not mutate it internally', () => {
            const controlled = [{ uid: 'u1', name: 'remote.png', status: 'done' as const, percent: 100 }];
            const onChange = vi.fn();
            render(<Upload fileList={controlled} onChange={onChange} />);
            expect(screen.getByText('remote.png')).toBeInTheDocument();
            expect(screen.getByLabelText('Uploaded')).toBeInTheDocument();
            fireEvent.click(screen.getByLabelText('Remove remote.png'));
            // in controlled mode the component only notifies and does not change state itself
            expect(onChange.mock.calls.at(-1)![0]).toMatchObject({ fileList: [] });
        });

        it('does not revoke the ObjectURL before the external list actually removes the file', async () => {
            const revoke = window.URL.revokeObjectURL as ReturnType<typeof vi.fn>;
            // in real apps consumers often call the API first and setFileList on success (async update)
            const Host = () => {
                const [fileList, setFileList] = useState<UploadFile[]>([]);
                return (
                    <Upload
                        listType="picture-card"
                        fileList={fileList}
                        onChange={(info) => {
                            setTimeout(() => setFileList(info.fileList), 0);
                        }}
                    />
                );
            };
            const { container } = render(<Host />);
            await act(async () => {
                pickFiles(getInput(container), [makeFile('p.png', 'image/png')]);
            });
            await act(async () => {
                vi.advanceTimersByTime(0);
            });
            expect(screen.getByLabelText('Remove p.png')).toBeInTheDocument();
            await act(async () => {
                fireEvent.click(screen.getByLabelText('Remove p.png'));
            });
            // external fileList has not updated yet; revoking now would break thumbnails still being rendered
            expect(revoke).not.toHaveBeenCalled();
            await act(async () => {
                vi.advanceTimersByTime(0);
            });
            // controlled diff releases the item once it finds it was removed externally
            expect(revoke).toHaveBeenCalledTimes(1);
        });
    });

    describe('picture-card', () => {
        it('renders tiles with object URL preview and an add tile', () => {
            const { container } = render(<Upload listType="picture-card" />);
            pickFiles(getInput(container), [makeFile('pic.png', 'image/png')]);

            const img = container.querySelector(`.mk-island-upload-card-img`) as HTMLImageElement;
            expect(img).toBeInTheDocument();
            expect(img).toHaveAttribute('src', 'blob:mock-url');
            expect(screen.getByLabelText('Upload files')).toBeInTheDocument(); // add block
        });

        it('keeps the add tile when maxCount reached (so it can replace the oldest)', () => {
            render(
                <Upload
                    listType="picture-card"
                    maxCount={1}
                    defaultFileList={[{ uid: '1', name: 'x.png', status: 'done' }]}
                />
            );
            expect(screen.getByLabelText('Upload files')).toBeInTheDocument();
        });

        it('revokes the object URL on remove', () => {
            const { container } = render(<Upload listType="picture-card" />);
            pickFiles(getInput(container), [makeFile('pic.png', 'image/png')]);
            fireEvent.click(screen.getByLabelText('Remove pic.png'));
            expect(window.URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
            expect(container.querySelector(`.mk-island-upload-card-img`)).not.toBeInTheDocument();
        });

        it('opens the built-in lightbox when clicking the card image (default preview, no onPreview)', () => {
            const { container } = render(<Upload listType="picture-card" />);
            pickFiles(getInput(container), [makeFile('pic.png', 'image/png')]);
            fireEvent.click(container.querySelector(`.mk-island-upload-card-img`) as HTMLImageElement);
            const dialog = screen.getByRole('dialog', { name: 'Preview pic.png' });
            expect(dialog).toBeInTheDocument();
        });

        it('closes the built-in lightbox on Escape', () => {
            const { container } = render(<Upload listType="picture-card" />);
            pickFiles(getInput(container), [makeFile('pic.png', 'image/png')]);
            fireEvent.click(container.querySelector(`.mk-island-upload-card-img`) as HTMLImageElement);
            expect(screen.getByRole('dialog')).toBeInTheDocument();
            fireEvent.keyDown(document, { key: 'Escape' });
            expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        });

        it('does not auto-open the lightbox for non-image files with no url', () => {
            const { container } = render(<Upload listType="picture-card" />);
            // non-image without a generatable url renders no previewable card image and clicking should not open a lightbox
            pickFiles(getInput(container), [makeFile('doc.pdf', 'application/pdf')]);
            expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        });
    });

    describe('listType="picture"', () => {
        it('renders an inline thumbnail img for image files', () => {
            const { container } = render(<Upload listType="picture" />);
            pickFiles(getInput(container), [makeFile('pic.png', 'image/png')]);
            const img = container.querySelector(`.mk-island-upload-text-thumb-img`) as HTMLImageElement;
            expect(img).toBeInTheDocument();
            expect(img).toHaveAttribute('src', 'blob:mock-url');
        });

        it('falls back to a file icon for non-image files', () => {
            const { container } = render(<Upload listType="picture" />);
            pickFiles(getInput(container), [makeFile('a.txt')]);
            expect(container.querySelector(`.mk-island-upload-text-thumb`)).toBeInTheDocument();
            expect(container.querySelector(`.mk-island-upload-text-thumb-img`)).not.toBeInTheDocument();
        });

        it('replaces the separate file icon with the thumbnail', () => {
            const { container } = render(<Upload listType="picture" />);
            pickFiles(getInput(container), [makeFile('a.txt')]);
            expect(container.querySelector(`.mk-island-upload-file-icon`)).not.toBeInTheDocument();
        });
    });

    describe('real upload (action)', () => {
        let latestXhr: {
            open: ReturnType<typeof vi.fn>;
            send: ReturnType<typeof vi.fn>;
            abort: ReturnType<typeof vi.fn>;
            setRequestHeader: ReturnType<typeof vi.fn>;
            withCredentials?: boolean;
            status: number;
            response: unknown;
            onload: (() => void) | null;
            onerror: (() => void) | null;
            onabort: (() => void) | null;
            upload: { onprogress: ((e: ProgressEvent) => void) | null };
            sentForm?: FormData | null;
        };
        class FakeXHR {
            open = vi.fn();
            send = vi.fn((body?: FormData) => {
                latestXhr.sentForm = body ?? null;
            });
            abort = vi.fn();
            setRequestHeader = vi.fn();
            status = 200;
            response: unknown = '';
            onload: (() => void) | null = null;
            onerror: (() => void) | null = null;
            onabort: (() => void) | null = null;
            upload: { onprogress: ((e: ProgressEvent) => void) | null } = { onprogress: null };
            constructor() {
                latestXhr = this as unknown as typeof latestXhr;
            }
        }
        beforeEach(() => {
            latestXhr = undefined!;
            vi.stubGlobal('XMLHttpRequest', FakeXHR);
        });
        afterEach(() => {
            vi.unstubAllGlobals();
        });

        it('uses XHR FormData upload when action is provided', () => {
            const { container } = render(<Upload action="/api/upload" />);
            pickFiles(getInput(container), [makeFile('a.png', 'image/png')]);
            expect(latestXhr.open).toHaveBeenCalledWith('POST', '/api/upload', true);
            expect(latestXhr.send).toHaveBeenCalled();
        });

        it('supports function form for action (per-file URL)', async () => {
            const { container } = render(<Upload action={(file) => `/oss/${file.name}`} />);
            await pickFilesAsync(getInput(container), [makeFile('k.txt')]);
            expect(latestXhr.open).toHaveBeenCalledWith('POST', '/oss/k.txt', true);
        });

        it('supports function form for data (per-file signature)', async () => {
            const { container } = render(
                <Upload action="/api" data={(file) => ({ filename: file.name, sign: 'abc' })} />
            );
            await pickFilesAsync(getInput(container), [makeFile('v.txt')]);
            const form = latestXhr.sentForm as FormData;
            expect(form.get('filename')).toBe('v.txt');
            expect(form.get('sign')).toBe('abc');
        });

        it('awaits an async action (per-file signed URL) instead of sending a Promise', async () => {
            const { container } = render(<Upload action={() => Promise.resolve('/oss/signed')} />);
            await pickFilesAsync(getInput(container), [makeFile('s.txt')]);
            // old implementation did not await and treated a Promise as the address (request went to "[object Promise]")
            expect(latestXhr.open).toHaveBeenCalledWith('POST', '/oss/signed', true);
        });

        it('awaits async data fields before building FormData', async () => {
            const { container } = render(<Upload action="/api" data={() => Promise.resolve({ sign: 'async-sign' })} />);
            await pickFilesAsync(getInput(container), [makeFile('s.txt')]);
            expect((latestXhr.sentForm as FormData).get('sign')).toBe('async-sign');
        });

        it.each([
            { source: 'passed in', action: '' },
            { source: 'returned', action: () => '' },
        ])('reports failure when the upload URL is empty ($source) and does not simulate an upload', async ({ action }) => {
            vi.useRealTimers();
            const user = setup();
            const onChange = vi.fn();
            const { container } = render(<Upload action={action} onChange={onChange} />);
            await user.upload(getInput(container), makeFile('e.txt'));
            expect(onChange.mock.calls.at(-1)?.[0].file.status).toBe('error');
            expect(latestXhr).toBeUndefined();
            expect(screen.getByLabelText('Upload failed')).toBeInTheDocument();
        });

        it('marks error when resolving action / data throws', async () => {
            const onChange = vi.fn();
            const { container } = render(
                <Upload
                    onChange={onChange}
                    action={() => {
                        throw new Error('sign failed');
                    }}
                />
            );
            await pickFilesAsync(getInput(container), [makeFile('e.txt')]);
            const last = (onChange.mock.calls.at(-1)![0] as { file: { status?: string; error?: unknown } }).file;
            expect(last.status).toBe('error');
            expect(last.error).toBeInstanceOf(Error);
        });

        it.each(['open', 'setRequestHeader', 'send'] as const)('reports failure and cleans up the request when XHR %s throws', async (step) => {
            vi.useRealTimers();
            const user = setup();
            const error = new Error(step);
            class FailingXHR extends FakeXHR {
                constructor() {
                    super();
                    this[step].mockImplementation(() => {
                        throw error;
                    });
                }
            }
            vi.stubGlobal('XMLHttpRequest', FailingXHR);
            const onChange = vi.fn();
            const { container, unmount } = render(
                <Upload action="/upload" headers={{ 'X-Test': '1' }} onChange={onChange} />
            );
            await user.upload(getInput(container), makeFile('a.txt'));
            expect(screen.getByLabelText('Upload failed')).toBeInTheDocument();
            expect(onChange.mock.calls.at(-1)?.[0].file).toMatchObject({ status: 'error', percent: 100, error });
            onChange.mockClear();
            act(() => {
                latestXhr.upload.onprogress?.({ lengthComputable: true, loaded: 1, total: 2 } as ProgressEvent);
                latestXhr.onload?.();
                latestXhr.onerror?.();
            });
            expect(onChange).not.toHaveBeenCalled();
            unmount();
            expect(latestXhr.abort).not.toHaveBeenCalled();
        });

        it('skips the request when the file is removed while resolving action', async () => {
            let resolveAction!: (url: string) => void;
            const { container } = render(
                <Upload
                    action={() =>
                        new Promise<string>((resolve) => {
                            resolveAction = resolve;
                        })
                    }
                />
            );
            pickFiles(getInput(container), [makeFile('late.txt')]);
            // user deleted the file while resolving the URL - after resuming it must not send the request or write the deleted file back to the list
            fireEvent.click(screen.getByLabelText('Remove late.txt'));
            await act(async () => {
                resolveAction('/api/late');
                await Promise.resolve();
            });
            expect(latestXhr).toBeUndefined();
            expect(screen.queryByText('late.txt')).not.toBeInTheDocument();
        });

        describe('cancels uploads on unmount', () => {
            beforeEach(() => {
                vi.useRealTimers();
            });

            it.each(['while hidden', 'once shown again'])('keeps requests and thumbnails while Suspense temporarily hides it, and %s can finish uploading', async (when) => {
                const user = setup();
                const onChange = vi.fn();
                const gate = deferred<void>();
                function Pause({ active }: { active: boolean }) {
                    if (active) throw gate.promise;
                    return null;
                }
                const view = (active: boolean) => (
                    <Suspense fallback={<span>Now loading</span>}>
                        <Upload action="/api" listType="picture" onChange={onChange} />
                        <Pause active={active} />
                    </Suspense>
                );
                const { container, rerender, unmount } = render(view(false));
                await user.upload(getInput(container), makeFile('a.png', 'image/png'));
                const request = latestXhr;
                expect(request.send).toHaveBeenCalledTimes(1);
                rerender(view(true));
                expect(screen.getByText('Now loading')).toBeInTheDocument();
                expect(request.abort).not.toHaveBeenCalled();
                expect(URL.revokeObjectURL).not.toHaveBeenCalled();
                if (when === 'while hidden') act(() => request.onload?.());
                rerender(view(false));
                await act(async () => gate.resolve());
                if (when === 'once shown again') act(() => request.onload?.());
                expect(latestXhr).toBe(request);
                expect(onChange.mock.calls.at(-1)?.[0].file.status).toBe('done');
                unmount();
                expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);
            });

            it('unmounting while awaiting beforeUpload does not create thumbnails or start custom upload', async () => {
                const user = setup();
                const check = deferred<boolean>();
                const beforeUpload = vi.fn(() => check.promise);
                const customRequest = vi.fn();
                const onChange = vi.fn();
                const { container, unmount } = render(
                    <Upload multiple beforeUpload={beforeUpload} customRequest={customRequest} onChange={onChange} />
                );
                await user.upload(getInput(container), [makeFile('a.png', 'image/png'), makeFile('b.txt')]);
                expect(beforeUpload).toHaveBeenCalledTimes(1);
                unmount();
                await act(async () => check.resolve(true));
                expect(beforeUpload).toHaveBeenCalledTimes(1);
                expect(URL.createObjectURL).not.toHaveBeenCalled();
                expect(customRequest).not.toHaveBeenCalled();
                expect(onChange).not.toHaveBeenCalled();
            });

            it('unmounting while awaiting action does not fetch data or create XHR', async () => {
                const user = setup();
                const url = deferred<string>();
                const action = vi.fn(() => url.promise);
                const data = vi.fn();
                const { container, unmount } = render(<Upload action={action} data={data} />);
                await user.upload(getInput(container), makeFile('a.txt'));
                expect(action).toHaveBeenCalledOnce();
                unmount();
                await act(async () => url.resolve('/api'));
                expect(data).not.toHaveBeenCalled();
                expect(latestXhr).toBeUndefined();
            });

            it('unmounting while awaiting data does not create XHR', async () => {
                const user = setup();
                const signature = deferred<{ sign: string }>();
                const data = vi.fn(() => signature.promise);
                const { container, unmount } = render(<Upload action="/api" data={data} />);
                await user.upload(getInput(container), makeFile('a.txt'));
                expect(data).toHaveBeenCalledOnce();
                unmount();
                await act(async () => signature.resolve({ sign: 'ready' }));
                expect(latestXhr).toBeUndefined();
            });

            it('ignores progress and result from customRequest after unmount', async () => {
                const user = setup();
                const onChange = vi.fn();
                const customRequest = vi.fn();
                const { container, unmount } = render(<Upload customRequest={customRequest} onChange={onChange} />);
                await user.upload(getInput(container), makeFile('a.txt'));
                const { onProgress, onSuccess, onError } = customRequest.mock.calls[0]![0];
                unmount();
                onChange.mockClear();
                onProgress(60);
                onSuccess();
                onError();
                expect(onChange).not.toHaveBeenCalled();
            });

            it('starts requests normally under StrictMode, aborts on unmount and ignores late callbacks', async () => {
                const user = setup();
                const onChange = vi.fn();
                const { container, unmount } = render(
                    <StrictMode>
                        <Upload action="/api" onChange={onChange} />
                    </StrictMode>
                );
                await user.upload(getInput(container), makeFile('a.png', 'image/png'));
                expect(latestXhr.send).toHaveBeenCalledOnce();
                onChange.mockClear();
                unmount();
                expect(latestXhr.abort).toHaveBeenCalledOnce();
                expect(URL.revokeObjectURL).toHaveBeenCalledOnce();
                latestXhr.onload!();
                expect(onChange).not.toHaveBeenCalled();
            });
        });

        it('honors method / headers / withCredentials / data', () => {
            const { container } = render(
                <Upload
                    action="/api/upload"
                    method="PUT"
                    headers={{ Authorization: 'Bearer abc' }}
                    data={{ source: 'demo' }}
                    withCredentials
                />
            );
            pickFiles(getInput(container), [makeFile('a.txt')]);
            expect(latestXhr.withCredentials).toBe(true);
            expect(latestXhr.setRequestHeader).toHaveBeenCalledWith('Authorization', 'Bearer abc');
        });

        it('passes Blob/File data fields through FormData without stringifying', () => {
            const attachment = new File(['payload'], 'att.txt', { type: 'text/plain' });
            const blob = new Blob(['payload'], { type: 'text/plain' });
            const { container } = render(
                <Upload action="/api/upload" data={{ source: 'demo', attachment, extraBlob: blob }} />
            );
            pickFiles(getInput(container), [makeFile('a.txt')]);
            const form = latestXhr.sentForm as FormData;
            // strings are still serialized
            expect(form.get('source')).toBe('demo');
            // File is passed through as is (old implementation turned it into '[object File]' via String())
            expect(form.get('attachment')).toBe(attachment);
            // a bare Blob becomes a File per FormData spec, but must never be stringified
            const storedBlob = form.get('extraBlob');
            expect(typeof storedBlob).not.toBe('string');
            expect(storedBlob).toBeInstanceOf(File);
            expect((storedBlob as File).size).toBe(blob.size);
        });

        it('maps progress and 2xx response to uploading/done', () => {
            const onChange = vi.fn();
            const { container } = render(<Upload action="/api/upload" onChange={onChange} />);
            pickFiles(getInput(container), [makeFile('a.png', 'image/png')]);
            const xhr = latestXhr;
            act(() => {
                xhr.upload.onprogress!({ lengthComputable: true, loaded: 50, total: 100 } as ProgressEvent);
            });
            let list = (onChange.mock.calls.at(-1)![0] as { fileList: Array<{ percent: number; status: string }> })
                .fileList;
            expect(list[0]!.percent).toBe(50);
            expect(list[0]!.status).toBe('uploading');
            act(() => {
                xhr.status = 200;
                xhr.onload!();
            });
            list = (onChange.mock.calls.at(-1)![0] as { fileList: Array<{ percent: number; status: string }> })
                .fileList;
            expect(list[0]!.status).toBe('done');
            expect(screen.getByLabelText('Uploaded')).toBeInTheDocument();
        });

        it('marks error on a non-2xx response', () => {
            const onChange = vi.fn();
            const { container } = render(<Upload action="/api/upload" onChange={onChange} />);
            pickFiles(getInput(container), [makeFile('a.txt')]);
            act(() => {
                latestXhr.status = 500;
                latestXhr.onload!();
            });
            const list = (onChange.mock.calls.at(-1)![0] as { fileList: Array<{ status: string }> }).fileList;
            expect(list[0]!.status).toBe('error');
            expect(screen.getByLabelText('Upload failed')).toBeInTheDocument();
        });

        it('aborts the in-flight request when the file is removed', () => {
            const { container } = render(<Upload action="/api/upload" />);
            pickFiles(getInput(container), [makeFile('a.txt')]);
            const xhr = latestXhr;
            fireEvent.click(screen.getByLabelText('Remove a.txt'));
            expect(xhr.abort).toHaveBeenCalled();
        });

        it('customRequest takes precedence over action', () => {
            let api: { onError: () => void } | null = null;
            const onChange = vi.fn();
            const { container } = render(
                <Upload
                    action="/api/upload"
                    customRequest={(options) => {
                        api = options;
                    }}
                    onChange={onChange}
                />
            );
            pickFiles(getInput(container), [makeFile('x.txt')]);
            expect(latestXhr).toBeUndefined();
            act(() => api!.onError());
            const list = (onChange.mock.calls.at(-1)![0] as { fileList: Array<{ status: string }> }).fileList;
            expect(list[0]!.status).toBe('error');
        });

        it('attaches the server response to file.response after a 2xx upload', () => {
            const onChange = vi.fn();
            const { container } = render(<Upload action="/api/upload" onChange={onChange} />);
            pickFiles(getInput(container), [makeFile('a.txt')]);
            act(() => {
                latestXhr.response = 'ok';
                latestXhr.status = 200;
                latestXhr.onload!();
            });
            const info = onChange.mock.calls.at(-1)![0] as {
                file: { response?: unknown };
                fileList: Array<{ response?: unknown }>;
            };
            expect(info.file.response).toBe('ok');
            expect(info.fileList[0]!.response).toBe('ok');
        });

        it('attaches the error to file.error after a non-2xx upload', () => {
            const onChange = vi.fn();
            const { container } = render(<Upload action="/api/upload" onChange={onChange} />);
            pickFiles(getInput(container), [makeFile('a.txt')]);
            act(() => {
                latestXhr.response = 'fail';
                latestXhr.status = 500;
                latestXhr.onload!();
            });
            const info = onChange.mock.calls.at(-1)![0] as {
                file: { error?: unknown };
                fileList: Array<{ error?: unknown }>;
            };
            expect(info.file.error).toBe('fail');
            expect(info.fileList[0]!.error).toBe('fail');
        });
    });

    describe('showUploadList', () => {
        it('hides the text list when showUploadList=false', () => {
            const { container } = render(<Upload showUploadList={false} />);
            pickFiles(getInput(container), [makeFile('a.txt')]);
            expect(container.querySelector(`.mk-island-upload-text-list`)).not.toBeInTheDocument();
            expect(screen.getByRole('button', { name: 'Upload files. Click to upload' })).toBeInTheDocument();
        });

        it('picture-card with showUploadList=false shows only the add tile', () => {
            const { container } = render(<Upload listType="picture-card" showUploadList={false} />);
            pickFiles(getInput(container), [makeFile('pic.png', 'image/png')]);
            expect(container.querySelector(`.mk-island-upload-card`)).not.toBeInTheDocument();
            expect(screen.getByLabelText('Upload files')).toBeInTheDocument(); // add tile remains
        });

        it('showUploadList={ showRemoveIcon: false } hides the remove button', () => {
            render(<Upload showUploadList={{ showRemoveIcon: false }} />);
            pickFiles(document.body, [makeFile('a.txt')]);
            expect(screen.queryByLabelText('Remove a.txt')).not.toBeInTheDocument();
        });

        it('showUploadList={ showPreviewIcon: false } hides the preview eye for images', () => {
            render(<Upload showUploadList={{ showPreviewIcon: false }} onPreview={() => {}} />);
            pickFiles(document.body, [makeFile('pic.png', 'image/png')]);
            expect(screen.queryByLabelText('Preview pic.png')).not.toBeInTheDocument();
        });
    });

    describe('onPreview', () => {
        it('fires onPreview when the picture-card eye icon is clicked', () => {
            const onPreview = vi.fn();
            const { container } = render(<Upload listType="picture-card" onPreview={onPreview} />);
            pickFiles(getInput(container), [makeFile('pic.png', 'image/png')]);
            fireEvent.click(screen.getByLabelText('Preview pic.png'));
            expect(onPreview).toHaveBeenCalledTimes(1);
            expect(onPreview.mock.calls[0]![0]).toMatchObject({ name: 'pic.png' });
        });

        it('fires onPreview via the eye button on a text-row image', () => {
            const onPreview = vi.fn();
            const { container } = render(<Upload onPreview={onPreview} />);
            pickFiles(getInput(container), [makeFile('pic.png', 'image/png')]);
            fireEvent.click(screen.getByLabelText('Preview pic.png'));
            expect(onPreview).toHaveBeenCalledTimes(1);
            expect(onPreview.mock.calls[0]![0]).toMatchObject({ name: 'pic.png' });
        });

        it('opens the built-in lightbox from a text-row image when no onPreview is given', () => {
            const { container } = render(<Upload />);
            pickFiles(getInput(container), [makeFile('pic.png', 'image/png')]);
            fireEvent.click(screen.getByLabelText('Preview pic.png'));
            expect(screen.getByRole('dialog', { name: 'Preview pic.png' })).toBeInTheDocument();
        });

        it('renders a preview eye on a picture-row image', () => {
            const { container } = render(<Upload listType="picture" onPreview={() => {}} />);
            pickFiles(getInput(container), [makeFile('pic.png', 'image/png')]);
            expect(screen.getByLabelText('Preview pic.png')).toBeInTheDocument();
        });

        it('does not render a preview eye for non-image files', () => {
            render(<Upload onPreview={() => {}} />);
            pickFiles(document.body, [makeFile('doc.pdf', 'application/pdf')]);
            expect(screen.queryByLabelText('Preview doc.pdf')).not.toBeInTheDocument();
        });
    });

    describe('onChange info shape + response/error', () => {
        it('passes { file, fileList } and surfaces the changed file', () => {
            const onChange = vi.fn();
            const { container } = render(<Upload onChange={onChange} />);
            pickFiles(getInput(container), [makeFile('a.txt')]);
            const info = onChange.mock.calls.at(-1)![0] as {
                file: { name: string };
                fileList: UploadFile[];
            };
            expect(info.file.name).toBe('a.txt');
            expect(info.fileList).toHaveLength(1);
        });

        it('customRequest onSuccess(response) attaches response to the file', () => {
            const onChange = vi.fn();
            const { container } = render(
                <Upload customRequest={({ onSuccess }) => onSuccess({ url: 'http://x/y.png' })} onChange={onChange} />
            );
            pickFiles(getInput(container), [makeFile('u.txt')]);
            const info = onChange.mock.calls.at(-1)![0] as {
                file: { response?: unknown };
            };
            expect(info.file.response).toEqual({ url: 'http://x/y.png' });
        });
    });

    describe('misc', () => {
        it('renders tip text below the trigger', () => {
            render(<Upload tip="Up to 5 MB each" />);
            expect(screen.getByText('Up to 5 MB each')).toBeInTheDocument();
        });

        it('renders tip text below the picture-card grid', () => {
            render(<Upload listType="picture-card" tip="Up to 4" />);
            expect(screen.getByText('Up to 4')).toBeInTheDocument();
        });

        it('maxCount reached: a new selection replaces the oldest file (text mode)', async () => {
            const onChange = vi.fn();
            const { container } = render(
                <Upload
                    maxCount={1}
                    defaultFileList={[{ uid: '1', name: 'old.txt', status: 'done' as const }]}
                    onChange={onChange}
                />
            );
            await act(async () => {
                pickFiles(getInput(container), [makeFile('new.txt')]);
            });
            const list = (onChange.mock.calls.at(-1)![0] as { fileList: Array<{ name: string }> }).fileList;
            expect(list).toHaveLength(1);
            expect(list[0]!.name).toBe('new.txt');
            expect(screen.queryByText('old.txt')).not.toBeInTheDocument();
            expect(screen.getByText('new.txt')).toBeInTheDocument();
        });

        it('maxCount>1 with room left: the new file is appended after the existing ones', async () => {
            const onChange = vi.fn();
            const { container } = render(
                <Upload
                    maxCount={2}
                    defaultFileList={[{ uid: '1', name: 'old.txt', status: 'done' as const }]}
                    onChange={onChange}
                />
            );
            await act(async () => {
                pickFiles(getInput(container), [makeFile('new.txt')]);
            });
            const list = (onChange.mock.calls.at(-1)![0] as { fileList: Array<{ name: string }> }).fileList;
            expect(list.map((f) => f.name)).toEqual(['old.txt', 'new.txt']);
            expect(screen.getByText('old.txt')).toBeInTheDocument();
            expect(screen.getByText('new.txt')).toBeInTheDocument();
        });

        it('maxCount>1 when full: the new file is dropped and onChange is not fired', async () => {
            const onChange = vi.fn();
            const { container } = render(
                <Upload
                    maxCount={2}
                    defaultFileList={[
                        { uid: '1', name: 'old1.txt', status: 'done' as const },
                        { uid: '2', name: 'old2.txt', status: 'done' as const },
                    ]}
                    onChange={onChange}
                />
            );
            await act(async () => {
                pickFiles(getInput(container), [makeFile('new.txt')]);
            });
            // new files are dropped when full and do not enter the list or fire onChange
            expect(onChange).not.toHaveBeenCalled();
            expect(screen.getByText('old1.txt')).toBeInTheDocument();
            expect(screen.getByText('old2.txt')).toBeInTheDocument();
            expect(screen.queryByText('new.txt')).not.toBeInTheDocument();
        });

        it('maxCount>1 when full: dropped files are not uploaded', async () => {
            const customRequest = vi.fn();
            const { container } = render(
                <Upload
                    maxCount={2}
                    customRequest={customRequest}
                    defaultFileList={[
                        { uid: '1', name: 'old1.txt', status: 'done' as const },
                        { uid: '2', name: 'old2.txt', status: 'done' as const },
                    ]}
                />
            );
            await act(async () => {
                pickFiles(getInput(container), [makeFile('new.txt')]);
            });
            expect(customRequest).not.toHaveBeenCalled();
        });

        it('exposes originFileObj and thumbUrl (url stays the download/remote address)', () => {
            const onChange = vi.fn();
            const { container } = render(<Upload onChange={onChange} />);
            pickFiles(getInput(container), [makeFile('pic.png', 'image/png')]);
            const info = onChange.mock.calls.at(-1)![0] as {
                file: { thumbUrl?: string; url?: string; originFileObj?: File };
            };
            expect(info.file.originFileObj).toBeInstanceOf(File);
            expect(info.file.originFileObj!.name).toBe('pic.png');
            // auto-generated ObjectURL goes to thumbUrl rather than url
            expect(info.file.thumbUrl).toBe('blob:mock-url');
            expect(info.file.url).toBeUndefined();
        });

        it('reports a removed file with status:"removed" via onChange', async () => {
            const onChange = vi.fn();
            const { container } = render(<Upload onChange={onChange} />);
            pickFiles(getInput(container), [makeFile('a.txt')]);
            fireEvent.click(screen.getByLabelText('Remove a.txt'));
            const info = onChange.mock.calls.at(-1)![0] as { file: { status?: string } };
            expect(info.file.status).toBe('removed');
        });

        it('sets the webkitdirectory attribute when directory=true', () => {
            const { container } = render(<Upload directory />);
            expect(getInput(container).getAttribute('webkitdirectory')).not.toBeNull();
        });

        it('omits webkitdirectory when directory is not set', () => {
            const { container } = render(<Upload />);
            expect(getInput(container).getAttribute('webkitdirectory')).toBeNull();
        });
    });

    describe('regression: resource release and late callbacks', () => {
        it('ignores a late customRequest callback after the file was removed (never reports an undefined file)', async () => {
            let succeed: (() => void) | null = null;
            const onChange = vi.fn();
            const { container } = render(
                <Upload
                    customRequest={({ onSuccess }) => {
                        succeed = () => onSuccess();
                    }}
                    onChange={onChange}
                />
            );
            await act(async () => {
                pickFiles(getInput(container), [makeFile('a.txt')]);
            });
            await act(async () => {
                fireEvent.click(screen.getByLabelText('Remove a.txt'));
            });
            onChange.mockClear();
            await act(async () => {
                succeed!();
            });
            // late callbacks must not fire onChange again, or info.file would be undefined (typed as required)
            expect(onChange).not.toHaveBeenCalled();
        });

        it('revokes the object URL when the consumer removes the file externally (controlled)', async () => {
            const onChange = vi.fn();
            const { container, rerender } = render(<Upload fileList={[]} onChange={onChange} />);
            await act(async () => {
                pickFiles(getInput(container), [makeFile('pic.png', 'image/png')]);
            });
            const added = (onChange.mock.calls[0]![0] as { fileList: UploadFile[] }).fileList;
            rerender(<Upload fileList={added} onChange={onChange} />);
            (window.URL.revokeObjectURL as ReturnType<typeof vi.fn>).mockClear();
            rerender(<Upload fileList={[]} onChange={onChange} />);
            expect(window.URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
        });

        it('does not leak: revoke is not called for files that are still listed', async () => {
            const onChange = vi.fn();
            const { container, rerender } = render(<Upload fileList={[]} onChange={onChange} />);
            await act(async () => {
                pickFiles(getInput(container), [makeFile('pic.png', 'image/png')]);
            });
            const added = (onChange.mock.calls[0]![0] as { fileList: UploadFile[] }).fileList;
            rerender(<Upload fileList={added} onChange={onChange} />);
            expect(window.URL.revokeObjectURL).not.toHaveBeenCalled();
        });

        it('closes the built-in lightbox when its file is removed', async () => {
            const { container } = render(<Upload listType="picture-card" />);
            await act(async () => {
                pickFiles(getInput(container), [makeFile('pic.png', 'image/png')]);
            });
            fireEvent.click(screen.getByAltText('pic.png'));
            expect(screen.getByRole('dialog')).toBeInTheDocument();
            await act(async () => {
                fireEvent.click(screen.getByLabelText('Remove pic.png'));
            });
            // after the file is removed its ObjectURL is revoked, so the popup must close instead of keeping a broken image
            expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        });

        it('moves focus into the lightbox and returns it to the opener on close', async () => {
            const { container } = render(<Upload />);
            await act(async () => {
                pickFiles(getInput(container), [makeFile('pic.png', 'image/png')]);
            });
            const opener = screen.getByLabelText('Preview pic.png');
            opener.focus();
            fireEvent.click(opener);
            expect(document.activeElement).toBe(screen.getByLabelText('Close preview'));
            fireEvent.click(screen.getByLabelText('Close preview'));
            expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
            expect(document.activeElement).toBe(opener);
        });

        it('traps Tab inside the lightbox and locks background scrolling', async () => {
            const { container } = render(<Upload />);
            await act(async () => {
                pickFiles(getInput(container), [makeFile('pic.png', 'image/png')]);
            });
            const opener = screen.getByLabelText('Preview pic.png');
            opener.focus();
            fireEvent.click(opener);
            const closeBtn = screen.getByLabelText('Close preview');
            // only the close button is focusable in the popup: Tab / Shift+Tab must be pulled back to it rather than escaping to background content
            fireEvent.keyDown(document, { key: 'Tab' });
            expect(document.activeElement).toBe(closeBtn);
            fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
            expect(document.activeElement).toBe(closeBtn);
            expect(document.body.style.overflow).toBe('hidden');
            fireEvent.click(closeBtn);
            expect(document.body.style.overflow).not.toBe('hidden');
        });
    });

    describe('onExceed', () => {
        it('fires with the dropped files when maxCount>1 is already full', async () => {
            const onExceed = vi.fn();
            const { container } = render(
                <Upload
                    maxCount={2}
                    onExceed={onExceed}
                    defaultFileList={[
                        { uid: '1', name: 'old1.txt', status: 'done' as const },
                        { uid: '2', name: 'old2.txt', status: 'done' as const },
                    ]}
                />
            );
            const extra = makeFile('new.txt');
            await act(async () => {
                pickFiles(getInput(container), [extra]);
            });
            expect(onExceed).toHaveBeenCalledTimes(1);
            expect(onExceed.mock.calls[0]![0]).toEqual([extra]);
        });

        it('fires for files left unprocessed when maxCount=1 with a multi-select', async () => {
            const onExceed = vi.fn();
            const { container } = render(<Upload multiple maxCount={1} onExceed={onExceed} />);
            const [first, ...rest] = [makeFile('a.txt'), makeFile('b.txt'), makeFile('c.txt')];
            await act(async () => {
                pickFiles(getInput(container), [first, ...rest]);
            });
            // old implementation broke out of the loop and silently dropped the extra 2 files (neither listed nor notified)
            expect(onExceed).toHaveBeenCalledTimes(1);
            expect(onExceed.mock.calls[0]![0]).toEqual(rest);
            expect(screen.getByText('a.txt')).toBeInTheDocument();
        });

        it('does not fire for maxCount=1 replacement (the old file is replaced, not exceeded)', async () => {
            const onExceed = vi.fn();
            const { container } = render(
                <Upload
                    maxCount={1}
                    onExceed={onExceed}
                    defaultFileList={[{ uid: '1', name: 'old.txt', status: 'done' as const }]}
                />
            );
            await act(async () => {
                pickFiles(getInput(container), [makeFile('new.txt')]);
            });
            expect(onExceed).not.toHaveBeenCalled();
        });
    });

    describe('boundary values', () => {
        it('maxCount={0} is treated as unlimited instead of blocking every selection', async () => {
            const onChange = vi.fn();
            const { container } = render(<Upload maxCount={0} onChange={onChange} />);
            await act(async () => {
                pickFiles(getInput(container), [makeFile('a.txt')]);
            });
            expect((onChange.mock.calls.at(-1)![0] as { fileList: UploadFile[] }).fileList).toHaveLength(1);
        });

        it('disables the remove buttons when disabled', () => {
            render(<Upload disabled defaultFileList={[{ uid: '1', name: 'a.txt' }]} />);
            expect(screen.getByLabelText('Remove a.txt')).toBeDisabled();
        });

        it('keeps only the first file when multiple is false (drag can bypass the input limit)', async () => {
            const onChange = vi.fn();
            render(<Upload drag onChange={onChange} />);
            const zone = screen.getByRole('button', { name: 'Upload files. Click or drop files here' });
            await act(async () => {
                fireEvent.drop(zone, { dataTransfer: { files: [makeFile('a.txt'), makeFile('b.txt')] } });
            });
            const list = (onChange.mock.calls.at(-1)![0] as { fileList: UploadFile[] }).fileList;
            expect(list.map((f) => f.name)).toEqual(['a.txt']);
        });

        it('does not truncate a folder selection when directory is set (without multiple)', async () => {
            const onChange = vi.fn();
            const { container } = render(<Upload directory onChange={onChange} />);
            await act(async () => {
                pickFiles(getInput(container), [makeFile('a.txt'), makeFile('b.txt'), makeFile('c.txt')]);
            });
            // old implementation truncated by multiple=false, so picking a whole folder only uploaded the first file
            const list = (onChange.mock.calls.at(-1)![0] as { fileList: UploadFile[] }).fileList;
            expect(list.map((f) => f.name)).toEqual(['a.txt', 'b.txt', 'c.txt']);
        });

        it('logs beforeUpload failures instead of silently dropping the file', async () => {
            const onChange = vi.fn();
            const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
            const { container } = render(
                <Upload
                    onChange={onChange}
                    beforeUpload={() => {
                        throw new Error('boom');
                    }}
                />
            );
            await act(async () => {
                pickFiles(getInput(container), [makeFile('a.txt')]);
            });
            expect(spy).toHaveBeenCalledTimes(1);
            expect(spy.mock.calls[0]![1]).toBeInstanceOf(Error);
            expect(onChange).not.toHaveBeenCalled();
            spy.mockRestore();
        });

        it('disables the preview buttons when disabled', async () => {
            render(
                <Upload
                    disabled
                    defaultFileList={[{ uid: '1', name: 'a.png', type: 'image/png', thumbUrl: 'blob:x' }]}
                />
            );
            const preview = screen.getByRole('button', { name: 'Preview a.png' });
            expect(preview).toBeDisabled();
            // old implementation did not wire disabled to the preview button, so the popup could still open when disabled
            fireEvent.click(preview);
            expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        });

        it('marks error when customRequest throws synchronously', async () => {
            const onChange = vi.fn();
            const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
            const { container } = render(
                <Upload
                    multiple
                    onChange={onChange}
                    customRequest={() => {
                        throw new Error('customRequest boom');
                    }}
                />
            );
            await act(async () => {
                pickFiles(getInput(container), [makeFile('a.txt'), makeFile('b.txt')]);
            });
            // old implementation let exceptions bubble into unhandled rejections: both files stayed uploading and the second never uploaded
            const list = (onChange.mock.calls.at(-1)![0] as { fileList: Array<{ status?: string }> }).fileList;
            expect(list.map((f) => f.status)).toEqual(['error', 'error']);
            expect(spy).toHaveBeenCalledTimes(2);
            spy.mockRestore();
        });

        it('filters dropped files by accept (the input attribute cannot police drag & drop)', async () => {
            const onChange = vi.fn();
            render(<Upload drag multiple accept="image/*" onChange={onChange} />);
            const zone = screen.getByRole('button', { name: 'Upload files. Click or drop files here' });
            await act(async () => {
                fireEvent.drop(zone, {
                    dataTransfer: { files: [makeFile('a.txt'), makeFile('b.png', 'image/png')] },
                });
            });
            const names = (onChange.mock.calls.at(-1)![0] as { fileList: Array<{ name: string }> }).fileList.map(
                (f) => f.name
            );
            expect(names).toEqual(['b.png']);
        });

        it('accepts extension patterns and ignores files without a MIME type', async () => {
            const onChange = vi.fn();
            const { container } = render(<Upload multiple accept=".png,.jpg" onChange={onChange} />);
            await act(async () => {
                pickFiles(getInput(container), [makeFile('a.png', 'image/png'), makeFile('b.pdf', 'application/pdf')]);
            });
            const names = (onChange.mock.calls.at(-1)![0] as { fileList: Array<{ name: string }> }).fileList.map(
                (f) => f.name
            );
            expect(names).toEqual(['a.png']);
        });

        it('logs and blocks when onRemove throws', async () => {
            const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
            const onChange = vi.fn();
            render(
                <Upload
                    defaultFileList={[{ uid: '1', name: 'a.txt' }]}
                    onChange={onChange}
                    onRemove={() => {
                        throw new Error('remove boom');
                    }}
                />
            );
            await act(async () => {
                fireEvent.click(screen.getByRole('button', { name: 'Remove a.txt' }));
            });
            expect(spy).toHaveBeenCalledTimes(1);
            expect(screen.getByText('a.txt')).toBeInTheDocument();
            spy.mockRestore();
        });

        it('keeps the original File in originFileObj when beforeUpload transforms it', async () => {
            const onChange = vi.fn();
            const renamed = new File(['data'], 'renamed.txt', { type: 'text/plain' });
            const original = makeFile('original.txt');
            const { container } = render(<Upload beforeUpload={() => renamed} onChange={onChange} />);
            await act(async () => {
                pickFiles(getInput(container), [original]);
            });
            const info = onChange.mock.calls.at(-1)![0] as { file: { name: string; originFileObj?: File } };
            expect(info.file.name).toBe('renamed.txt'); // the uploaded file is the transformed one
            expect(info.file.originFileObj).toBe(original); // originFileObj is still the original
        });
    });
});
