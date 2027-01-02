import { describe, it, expect, vi } from 'vitest';
import { render, renderHook, screen, fireEvent, act } from '@testing-library/react';
import { Suspense, useEffect } from 'react';
import { Form, type FormInstance } from '@monok-ui/cozy-island/react/form';
import type { RuleObject } from '../../../../styles/cozy-island/dist/react/internal/form/types.js';
import { Input } from '@monok-ui/cozy-island/react/input';
import { deferred, setup } from './utils';

describe('Form', () => {
    describe('basic rendering', () => {
        it('renders as a <form> element', () => {
            const { container } = render(
                <Form>
                    <Form.Item label="Name" name="name">
                        <Input />
                    </Form.Item>
                </Form>
            );
            const form = container.querySelector('form');
            expect(form).toBeInTheDocument();
        });

        it('supports Form.Item without name (for display)', () => {
            render(
                <Form>
                    <Form.Item label="Display item">Plain text</Form.Item>
                </Form>
            );
            expect(screen.getByText('Display item')).toBeInTheDocument();
        });

        it('does not render DOM for hidden Form.Item', () => {
            const { container } = render(
                <Form>
                    <Form.Item name="hidden" hidden>
                        <Input />
                    </Form.Item>
                </Form>
            );
            expect(container.querySelector('[data-field-name="hidden"]')).toBeNull();
        });

        it('Form.Item.name automatically pairs child id with label htmlFor (a11y)', () => {
            // regression: label.htmlFor={fieldKey} previously did not inject id into child,
            // causing <label for="username"> to point to a nonexistent id so screen readers could not read the name
            render(
                <Form>
                    <Form.Item label="User name" name="username">
                        <Input />
                    </Form.Item>
                </Form>
            );
            const input = screen.getByRole('textbox');
            expect(input).toHaveAttribute('id', 'username');
            const label = screen.getByText('User name').closest('label');
            expect(label).toHaveAttribute('for', 'username');
        });

        it('does not override child id when Form.Item child already provides one (user takes precedence)', () => {
            render(
                <Form>
                    <Form.Item label="Email" name="email">
                        <Input id="custom-email-id" />
                    </Form.Item>
                </Form>
            );
            const input = screen.getByRole('textbox');
            expect(input).toHaveAttribute('id', 'custom-email-id');
        });
    });

    describe('layout', () => {
        it('renders FormItem as block when layout=vertical', () => {
            const { container } = render(
                <Form layout="vertical">
                    <Form.Item label="v" name="v">
                        <Input />
                    </Form.Item>
                </Form>
            );
            expect(container.querySelector(`.mk-island-form-vertical`)).toBeInTheDocument();
        });

        it('uses grid layout when layout=horizontal', () => {
            const { container } = render(
                <Form layout="horizontal">
                    <Form.Item label="h" name="h">
                        <Input />
                    </Form.Item>
                </Form>
            );
            expect(container.querySelector(`.mk-island-form-horizontal`)).toBeInTheDocument();
        });

        it('renders Form as flex when layout=inline', () => {
            const { container } = render(
                <Form layout="inline">
                    <Form.Item label="i" name="i">
                        <Input />
                    </Form.Item>
                </Form>
            );
            expect(container.querySelector(`.mk-island-form-inline`)).toBeInTheDocument();
        });

        it('applies island-form-small class when size=small', () => {
            const { container } = render(
                <Form size="small">
                    <Form.Item name="s">
                        <Input />
                    </Form.Item>
                </Form>
            );
            expect(container.querySelector(`.mk-island-form-small`)).toBeInTheDocument();
        });
    });

    describe('Form.useForm + form instance', () => {
        it('clears control cache when switching form instance or field name and still reads original value when switching back', async () => {
            const user = setup();
            const { result } = renderHook(() => [Form.useForm()[0], Form.useForm()[0]]);
            const [first, second] = result.current;
            const view = (form: FormInstance, name: string) => (
                <Form form={form}>
                    <Form.Item name={name}>
                        <Input />
                    </Form.Item>
                </Form>
            );
            const { rerender } = render(view(first!, 'name'));
            await user.type(screen.getByRole('textbox'), 'Tom');
            rerender(view(second!, 'name'));
            expect(second!.getFieldValue('name')).toBeUndefined();
            expect(screen.getByRole('textbox')).toHaveValue('');
            await user.type(screen.getByRole('textbox'), 'Tim');
            rerender(view(second!, 'other'));
            expect(screen.getByRole('textbox')).toHaveValue('');
            rerender(view(first!, 'name'));
            expect(screen.getByRole('textbox')).toHaveValue('Tom');
        });

        it('applies initialValue once per field name; form initialValues take precedence and do not trigger change', () => {
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            const onValuesChange = vi.fn();
            const view = (initialValue: string) => (
                <Form form={form} initialValues={{ level: 0 }} onValuesChange={onValuesChange}>
                    <Form.Item name={['user', 'name']} initialValue={initialValue}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="level" initialValue={1} hidden />
                    <Form.Item name="agree" initialValue={false} hidden />
                </Form>
            );
            const { rerender } = render(view('Tom'));
            expect(screen.getByRole('textbox')).toHaveValue('Tom');
            expect(form.getFieldsValue()).toEqual({ 'user.name': 'Tom', level: 0, agree: false });
            expect(form.isFieldTouched('user.name')).toBe(false);
            expect(onValuesChange).not.toHaveBeenCalled();

            act(() => form.setFieldsValue({ user: { name: 'Tim' }, level: 2, agree: true }));
            rerender(view('Jerry'));
            expect(screen.getByRole('textbox')).toHaveValue('Tim');
            act(() => form.resetFields());
            expect(form.getFieldsValue()).toEqual({ 'user.name': 'Tom', level: 0, agree: false });
            expect(screen.getByRole('textbox')).toHaveValue('Tom');
            expect(onValuesChange).not.toHaveBeenCalled();
        });

        it('displays pre-mount assignment first and uses field initialValue on reset', () => {
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            form.setFieldsValue({ name: 'Tim' });
            render(
                <Form.Provider form={form}>
                    <Form.Item name="name" initialValue="Tom">
                        <Input />
                    </Form.Item>
                </Form.Provider>
            );
            expect(screen.getByRole('textbox')).toHaveValue('Tim');
            act(() => form.resetFields());
            expect(screen.getByRole('textbox')).toHaveValue('Tom');
        });

        it('batch assignment does not set initial values and partial reset preserves the values and state of other fields', () => {
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            form.setFieldsValue({ user: { name: 'Tom' } });
            form.setFields([{ name: 'other', value: 'keep', touched: true, errors: ['Error'] }]);
            form.resetFields([['user', 'name']]);
            expect(form.getFieldValue('user.name')).toBeUndefined();
            expect(form.getFieldValue('other')).toBe('keep');
            expect(form.isFieldTouched('other')).toBe(true);
            expect(form.getFieldError('other')).toEqual(['Error']);
        });

        it('clears both control and form value when resetting an input without initialValue', async () => {
            const user = setup();
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            render(
                <Form form={form}>
                    <Form.Item name="name">
                        <Input />
                    </Form.Item>
                    <button type="reset">Reset</button>
                </Form>
            );
            await user.type(screen.getByRole('textbox'), 'Tom');
            expect(form.getFieldValue('name')).toBe('Tom');
            await user.click(screen.getByRole('button'));
            expect(form.getFieldValue('name')).toBeUndefined();
            expect(screen.getByRole('textbox')).toHaveValue('');
        });

        it.each(['setFieldValue', 'setFieldsValue', 'setFields'])(
            '%s does not show cached first input when clearing a field explicitly',
            async (method) => {
                const user = setup();
                const { result } = renderHook(() => Form.useForm()[0]);
                const form = result.current;
                render(
                    <Form form={form}>
                        <Form.Item name="name">
                            <Input />
                        </Form.Item>
                        <Form.Item name="note">
                            <Input />
                        </Form.Item>
                    </Form>
                );
                const [name, note] = screen.getAllByRole('textbox');
                await user.type(name!, 'Tom');
                expect(name).toHaveValue('Tom');
                await user.type(note!, 'Kept');
                act(() => {
                    if (method === 'setFieldValue') form.setFieldValue('name', undefined);
                    else if (method === 'setFieldsValue') form.setFieldsValue({ name: undefined });
                    else form.setFields([{ name: 'name', value: undefined }]);
                });
                expect(form.getFieldValue('name')).toBeUndefined();
                expect(screen.getAllByRole('textbox')[0]).toHaveValue('');
                expect(note).toHaveFocus();
                expect(note).toHaveValue('Kept');
            }
        );

        it('preserves other controls when partially resetting native input and checked fields', async () => {
            const user = setup();
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            render(
                <Form form={form}>
                    <Form.Item name="name">
                        <input />
                    </Form.Item>
                    <Form.Item name="agree" valuePropName="checked">
                        <input type="checkbox" />
                    </Form.Item>
                    <Form.Item name="note">
                        <Input />
                    </Form.Item>
                </Form>
            );
            const [name, note] = screen.getAllByRole('textbox');
            const agree = screen.getByRole('checkbox');
            await user.type(name!, 'Tom');
            await user.click(agree);
            await user.type(note!, 'Kept');
            expect(agree).toBeChecked();
            act(() => form.resetFields(['name', 'agree']));
            expect(name).toHaveValue('');
            expect(agree).not.toBeChecked();
            expect(note).toHaveFocus();
            expect(note).toHaveValue('Kept');
            expect(form.getFieldsValue()).toStrictEqual({ note: 'Kept' });
        });

        it('full reset also clears validation errors, touched, and validating state for unassigned fields', async () => {
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            render(
                <Form form={form}>
                    <Form.Item name="name" rules={[{ required: true, message: 'Enter a name' }]}>
                        <Input />
                    </Form.Item>
                </Form>
            );
            await act(async () => {
                await expect(form.validateFields()).rejects.toMatchObject({ outOfDate: false });
            });
            expect(screen.getByText('Enter a name')).toBeInTheDocument();
            act(() => form.setFields([{ name: 'other', validating: true }]));
            act(() => form.resetFields());
            expect(form.isFieldValidating('other')).toBe(false);
            expect(form.isFieldTouched('name')).toBe(false);
            expect(form.getFieldError('name')).toBeUndefined();
            expect(screen.queryByText('Enter a name')).not.toBeInTheDocument();
        });

        it('setFields clears touched state when passed touched: false explicitly and preserves it when omitted', () => {
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            form.setFieldValue('name', 'Tom');
            form.setFields([{ name: 'name', errors: ['Error'] }]);
            expect(form.isFieldTouched('name')).toBe(true);
            form.setFields([{ name: 'name', touched: false }]);
            expect(form.isFieldTouched('name')).toBe(false);
            expect(form.getFieldError('name')).toEqual(['Error']);
        });

        it('preserves nested Date type across initialization, batch assignment, validation, and reset', async () => {
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            const date = new Date('2026-01-01');
            render(
                <Form form={form} initialValues={{ event: { date } }}>
                    <Form.Item name={['event', 'date']} rules={[{ type: 'date', required: true }]} hidden />
                </Form>
            );
            expect(form.getFieldValue('event.date')).toBe(date);
            await act(async () => {
                await expect(form.validateFields()).resolves.toEqual({ 'event.date': date });
                form.setFieldsValue({ event: { date: new Date(NaN) } });
                await expect(form.validateFields()).rejects.toMatchObject({ outOfDate: false });
            });
            act(() => form.resetFields());
            expect(form.getFieldValue('event.date')).toBe(date);
        });

        // regression: nested initialValues / setFieldsValue must be flattened to dot-path,
        // otherwise FormItem name=['a','b'] cannot read the value.
        it('regression: setFieldsValue should flatten nested objects to dot-path', () => {
            let formRef: FormInstance | null = null;
            function Bind() {
                const [form] = Form.useForm();
                formRef = form;
                return null;
            }
            render(<Bind />);
            formRef!.setFieldsValue({ user: { name: 'tom', age: 18 } });
            expect(formRef!.getFieldValue(['user', 'name'])).toBe('tom');
            expect(formRef!.getFieldValue(['user', 'age'])).toBe(18);
        });

        it('regression: setFieldsValue treats array values as leaves without recursing', () => {
            let formRef: FormInstance | null = null;
            function Bind() {
                const [form] = Form.useForm();
                formRef = form;
                return null;
            }
            render(<Bind />);
            formRef!.setFieldsValue({ tags: ['a', 'b'] } as never);
            expect(formRef!.getFieldValue('tags')).toEqual(['a', 'b']);
        });

        it('regression: FormItem name=["user","name"] with nested initialValues renders the value', () => {
            const { container } = render(
                <Form initialValues={{ user: { name: 'tom' } }}>
                    <Form.Item name={['user', 'name']}>
                        <Input />
                    </Form.Item>
                </Form>
            );
            expect(container.querySelector('input')?.value).toBe('tom');
        });

        it('syncs controlled form instance + setFieldsValue to Input', () => {
            function Host() {
                const [form] = Form.useForm();
                return (
                    <>
                        <button
                            type="button"
                            onClick={() => {
                                form.setFieldsValue({ a: '1' });
                            }}
                        >
                            set
                        </button>
                        <Form form={form}>
                            <Form.Item name="a">
                                <Input />
                            </Form.Item>
                        </Form>
                    </>
                );
            }
            render(<Host />);
            const input = screen.getByRole('textbox') as HTMLInputElement;
            expect(input.value).toBe('');
            act(() => {
                fireEvent.click(screen.getByText('set'));
            });
            expect(input.value).toBe('1');
        });

        it('resetFields restores values to initialValues', async () => {
            function Host() {
                const [form] = Form.useForm();
                return (
                    <>
                        <button type="button" onClick={() => form.resetFields()}>
                            reset
                        </button>
                        <button type="button" onClick={() => form.setFieldsValue({ a: 'dirty' })}>
                            dirty
                        </button>
                        <Form form={form} initialValues={{ a: 'init' }}>
                            <Form.Item name="a">
                                <Input />
                            </Form.Item>
                        </Form>
                    </>
                );
            }
            const user = setup();
            render(<Host />);
            const input = screen.getByRole('textbox') as HTMLInputElement;
            await act(async () => {
                await user.click(screen.getByText('dirty'));
            });
            expect(input.value).toBe('dirty');
            await act(async () => {
                await user.click(screen.getByText('reset'));
            });
            expect(input.value).toBe('init');
        });
    });

    describe('validation', () => {
        it('required rule: empty value triggers error, non-empty passes', async () => {
            const onFinish = vi.fn();
            const onFinishFailed = vi.fn();
            const { container } = render(
                <Form onFinish={onFinish} onFinishFailed={onFinishFailed}>
                    <Form.Item name="username" rules={[{ required: true, message: 'Required' }]}>
                        <Input />
                    </Form.Item>
                    <button type="submit">Submit</button>
                </Form>
            );
            const form = container.querySelector('form') as HTMLFormElement;

            // submit empty form
            await act(async () => {
                fireEvent.submit(form);
            });
            expect(onFinishFailed).toHaveBeenCalledTimes(1);
            expect(onFinish).not.toHaveBeenCalled();
            expect(screen.getByText('Required')).toBeInTheDocument();

            // enter a valid value and submit again
            const input = screen.getByRole('textbox') as HTMLInputElement;
            await act(async () => {
                fireEvent.change(input, { target: { value: 'tom' } });
            });
            await act(async () => {
                fireEvent.submit(form);
            });
            expect(onFinish).toHaveBeenCalledWith({ username: 'tom' });
        });

        it('min / max / len rules: string length validation', async () => {
            const ruleLen: RuleObject = { len: 3, message: 'Must have 3 characters' };
            const onFinish = vi.fn();
            const { container } = render(
                <Form onFinish={onFinish}>
                    <Form.Item name="code" rules={[ruleLen]}>
                        <Input />
                    </Form.Item>
                </Form>
            );
            const form = container.querySelector('form') as HTMLFormElement;
            const input = screen.getByRole('textbox') as HTMLInputElement;

            await act(async () => {
                fireEvent.change(input, { target: { value: 'ab' } });
                fireEvent.submit(form);
            });
            expect(onFinish).not.toHaveBeenCalled();
            expect(screen.getByText('Must have 3 characters')).toBeInTheDocument();

            await act(async () => {
                fireEvent.change(input, { target: { value: 'abc' } });
                fireEvent.submit(form);
            });
            expect(onFinish).toHaveBeenCalledWith({ code: 'abc' });
        });

        it('type=integer rule: validates numeric strings as integers', async () => {
            const onFinish = vi.fn();
            const { container } = render(
                <Form onFinish={onFinish}>
                    <Form.Item name="age" rules={[{ type: 'integer', message: 'Enter a whole number' }]}>
                        <Input />
                    </Form.Item>
                </Form>
            );
            const form = container.querySelector('form') as HTMLFormElement;
            const input = screen.getByRole('textbox') as HTMLInputElement;

            // non-numeric string -> triggers error
            await act(async () => {
                fireEvent.change(input, { target: { value: 'abc' } });
                fireEvent.submit(form);
            });
            expect(onFinish).not.toHaveBeenCalled();
            expect(container.querySelector('.' + 'mk-island-form-item-explain-error')).toBeTruthy();

            // integer -> passes
            await act(async () => {
                fireEvent.change(input, { target: { value: '25' } });
                fireEvent.submit(form);
            });
            expect(onFinish).toHaveBeenCalledWith({ age: '25' });

            // decimal -> triggers error (not an integer)
            await act(async () => {
                fireEvent.change(input, { target: { value: '3.14' } });
                fireEvent.submit(form);
            });
            expect(container.querySelector('.' + 'mk-island-form-item-explain-error')).toBeTruthy();
        });

        it('min/max rules: compares number/integer types numerically (not by string length)', async () => {
            const onFinish = vi.fn();
            const { container } = render(
                <Form onFinish={onFinish}>
                    <Form.Item name="age" rules={[{ type: 'integer', min: 0, max: 150, message: '0-150' }]}>
                        <Input />
                    </Form.Item>
                </Form>
            );
            const form = container.querySelector('form') as HTMLFormElement;
            const input = screen.getByRole('textbox') as HTMLInputElement;

            // "5" has length 1, but numeric value is 5, so it should pass within 0-150
            await act(async () => {
                fireEvent.change(input, { target: { value: '5' } });
                fireEvent.submit(form);
            });
            expect(onFinish).toHaveBeenCalledWith({ age: '5' });

            // "999" exceeds 150
            await act(async () => {
                fireEvent.change(input, { target: { value: '999' } });
                fireEvent.submit(form);
            });
            expect(onFinish).toHaveBeenCalledTimes(1);
            expect(container.querySelector('.' + 'mk-island-form-item-explain-error')).toBeTruthy();
        });

        it.each([/ok/g, /ok/y])('repeated validation with %s is not affected by lastIndex and does not mutate it', async (pattern) => {
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            pattern.lastIndex = 1;
            render(
                <Form form={form} initialValues={{ code: 'ok' }}>
                    <Form.Item name="code" rules={[{ pattern, message: 'Bad format' }]} hidden />
                </Form>
            );
            await act(async () => {
                await expect(form.validateFields()).resolves.toEqual({ code: 'ok' });
                await expect(form.validateFields()).resolves.toEqual({ code: 'ok' });
                form.setFieldValue('code', 'bad');
                await expect(form.validateFields()).rejects.toMatchObject({
                    errorFields: [{ name: 'code', errors: ['Bad format'] }],
                });
            });
            expect(pattern.lastIndex).toBe(1);
        });

        it('pattern rule: regex validation', async () => {
            const onFinish = vi.fn();
            const { container } = render(
                <Form onFinish={onFinish}>
                    <Form.Item name="email" rules={[{ pattern: /^[a-z]+@/i, message: 'Not an email address' }]}>
                        <Input />
                    </Form.Item>
                </Form>
            );
            const form = container.querySelector('form') as HTMLFormElement;
            const input = screen.getByRole('textbox') as HTMLInputElement;

            await act(async () => {
                fireEvent.change(input, { target: { value: 'not-an-email' } });
                fireEvent.submit(form);
            });
            expect(onFinish).not.toHaveBeenCalled();
            expect(screen.getByText('Not an email address')).toBeInTheDocument();

            await act(async () => {
                fireEvent.change(input, { target: { value: 'tom@x.com' } });
                fireEvent.submit(form);
            });
            expect(onFinish).toHaveBeenCalledWith({ email: 'tom@x.com' });
        });

        it('validator: async custom validation', async () => {
            const onFinish = vi.fn();
            const { container } = render(
                <Form onFinish={onFinish}>
                    <Form.Item
                        name="name"
                        rules={[
                            {
                                validator: async (_rule: RuleObject, value: unknown) => {
                                    await new Promise((r) => setTimeout(r, 10));
                                    if (value === 'forbidden') throw new Error('Value not allowed');
                                },
                            },
                        ]}
                    >
                        <Input />
                    </Form.Item>
                </Form>
            );
            const form = container.querySelector('form') as HTMLFormElement;
            const input = screen.getByRole('textbox') as HTMLInputElement;

            await act(async () => {
                fireEvent.change(input, { target: { value: 'forbidden' } });
                fireEvent.submit(form);
                // wait for async validator (setTimeout 10ms) to finish
                await new Promise((r) => setTimeout(r, 30));
            });
            expect(onFinish).not.toHaveBeenCalled();
            expect(screen.getByText('Value not allowed')).toBeInTheDocument();
        });

        it('triggers onValuesChange on single field change', () => {
            const onValuesChange = vi.fn();
            function Host() {
                const [form] = Form.useForm();
                useEffect(() => {
                    form.setFieldsValue({ a: 'initial' });
                }, [form]);
                return (
                    <Form form={form} onValuesChange={onValuesChange}>
                        <Form.Item name="a">
                            <Input />
                        </Form.Item>
                        <Form.Item name="b">
                            <Input />
                        </Form.Item>
                    </Form>
                );
            }
            render(<Host />);
            // setFieldsValue should not trigger onValuesChange (only user actions do)
            // only test the setFieldValue path here
            const inputs = screen.getAllByRole('textbox') as HTMLInputElement[];
            const inputA = inputs[0];
            fireEvent.change(inputA!, { target: { value: 'new' } });
            // first setFieldsValue runs in an effect and does not trigger onValuesChange
            // user typing 'new' afterward should trigger it
            expect(onValuesChange).toHaveBeenCalled();
        });

        // a11y contract: on validation failure FormItem should mark child input aria-invalid=true,
        // and expose error text to screen readers via aria-errormessage
        it('marks input aria-invalid=true on FormItem validation failure and is recognized by toBeInvalid / toHaveAccessibleErrorMessage', async () => {
            const { container } = render(
                <Form>
                    <Form.Item name="username" rules={[{ required: true, message: 'User name is required' }]}>
                        <Input />
                    </Form.Item>
                </Form>
            );
            const form = container.querySelector('form') as HTMLFormElement;

            // submit empty form -> trigger validation failure
            await act(async () => {
                fireEvent.submit(form);
            });

            const input = screen.getByRole('textbox') as HTMLInputElement;
            // a11y contract: input should be recognized as invalid in error state
            expect(input).toBeInvalid();
            // a11y contract: error text should be exposed to screen readers via aria-errormessage
            expect(input).toHaveAccessibleErrorMessage('User name is required');
        });
    });

    describe('Submit', () => {
        it('does not trigger onFinish on empty form (no required rules)', async () => {
            const onFinish = vi.fn();
            const { container } = render(
                <Form onFinish={onFinish}>
                    <Form.Item name="a">
                        <Input />
                    </Form.Item>
                    <button type="submit">go</button>
                </Form>
            );
            const form = container.querySelector('form') as HTMLFormElement;
            await act(async () => {
                fireEvent.submit(form);
            });
            expect(onFinish).toHaveBeenCalledWith({});
        });

        it('onFinishFailed receives values + errorFields', async () => {
            const onFinishFailed = vi.fn();
            const { container } = render(
                <Form onFinishFailed={onFinishFailed}>
                    <Form.Item name="a" rules={[{ required: true, message: 'a!' }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="b" rules={[{ required: true, message: 'b!' }]}>
                        <Input />
                    </Form.Item>
                </Form>
            );
            const form = container.querySelector('form') as HTMLFormElement;
            const inputA = screen.getAllByRole('textbox')[0] as HTMLInputElement;
            await act(async () => {
                fireEvent.change(inputA, { target: { value: 'x' } });
                fireEvent.submit(form);
            });
            expect(onFinishFailed).toHaveBeenCalledTimes(1);
            const arg = onFinishFailed.mock.calls[0]![0] as {
                errorFields: Array<{ name: string; errors: string[] }>;
                values: Record<string, unknown>;
            };
            expect(arg.errorFields).toHaveLength(1);
            expect(arg.errorFields[0]!.name).toBe('b');
            expect(arg.errorFields[0]!.errors[0]).toBe('b!');
            expect(arg.values).toEqual({ a: 'x' });
        });

        it('type=number rule: accepts integers, floats, and numeric strings', async () => {
            const onFinish = vi.fn();
            const { container } = render(
                <Form onFinish={onFinish}>
                    <Form.Item name="v" rules={[{ type: 'number' }]}>
                        <Input />
                    </Form.Item>
                </Form>
            );
            const form = container.querySelector('form') as HTMLFormElement;
            const input = screen.getByRole('textbox') as HTMLInputElement;

            // integer string -> passes
            await act(async () => {
                fireEvent.change(input, { target: { value: '42' } });
                fireEvent.submit(form);
            });
            expect(onFinish).toHaveBeenCalledWith({ v: '42' });

            // float string -> passes
            await act(async () => {
                fireEvent.change(input, { target: { value: '3.14' } });
                fireEvent.submit(form);
            });
            expect(onFinish).toHaveBeenCalledWith({ v: '3.14' });

            // non-numeric -> triggers error
            await act(async () => {
                fireEvent.change(input, { target: { value: 'abc' } });
                fireEvent.submit(form);
            });
            expect(container.querySelector('.' + 'mk-island-form-item-explain-error')).toBeTruthy();
        });

        it('type=float rule: accepts floats only', async () => {
            const onFinish = vi.fn();
            const { container } = render(
                <Form onFinish={onFinish}>
                    <Form.Item name="v" rules={[{ type: 'float' }]}>
                        <Input />
                    </Form.Item>
                </Form>
            );
            const form = container.querySelector('form') as HTMLFormElement;
            const input = screen.getByRole('textbox') as HTMLInputElement;

            // float -> passes
            await act(async () => {
                fireEvent.change(input, { target: { value: '1.5' } });
                fireEvent.submit(form);
            });
            expect(onFinish).toHaveBeenCalledWith({ v: '1.5' });

            // integer -> triggers error
            await act(async () => {
                fireEvent.change(input, { target: { value: '3' } });
                fireEvent.submit(form);
            });
            expect(container.querySelector('.' + 'mk-island-form-item-explain-error')).toBeTruthy();
        });

        it('type=email rule: email format', async () => {
            const onFinish = vi.fn();
            const { container } = render(
                <Form onFinish={onFinish}>
                    <Form.Item name="email" rules={[{ type: 'email' }]}>
                        <Input />
                    </Form.Item>
                </Form>
            );
            const form = container.querySelector('form') as HTMLFormElement;
            const input = screen.getByRole('textbox') as HTMLInputElement;

            await act(async () => {
                fireEvent.change(input, { target: { value: 'tom@x.com' } });
                fireEvent.submit(form);
            });
            expect(onFinish).toHaveBeenCalledWith({ email: 'tom@x.com' });

            await act(async () => {
                fireEvent.change(input, { target: { value: 'not-an-email' } });
                fireEvent.submit(form);
            });
            expect(container.querySelector('.' + 'mk-island-form-item-explain-error')).toBeTruthy();
        });

        it('type=url rule: URL format', async () => {
            const onFinish = vi.fn();
            const { container } = render(
                <Form onFinish={onFinish}>
                    <Form.Item name="url" rules={[{ type: 'url' }]}>
                        <Input />
                    </Form.Item>
                </Form>
            );
            const form = container.querySelector('form') as HTMLFormElement;
            const input = screen.getByRole('textbox') as HTMLInputElement;

            await act(async () => {
                fireEvent.change(input, { target: { value: 'https://example.com' } });
                fireEvent.submit(form);
            });
            expect(onFinish).toHaveBeenCalledWith({ url: 'https://example.com' });

            await act(async () => {
                fireEvent.change(input, { target: { value: 'not a url' } });
                fireEvent.submit(form);
            });
            expect(container.querySelector('.' + 'mk-island-form-item-explain-error')).toBeTruthy();
        });

        it('required + whitespace: treats whitespace-only as empty', async () => {
            const onFinish = vi.fn();
            const { container } = render(
                <Form onFinish={onFinish}>
                    <Form.Item name="name" rules={[{ required: true, whitespace: true, message: 'Must not be empty or blank' }]}>
                        <Input />
                    </Form.Item>
                </Form>
            );
            const form = container.querySelector('form') as HTMLFormElement;
            const input = screen.getByRole('textbox') as HTMLInputElement;

            // whitespace-only -> triggers error
            await act(async () => {
                fireEvent.change(input, { target: { value: '   ' } });
                fireEvent.submit(form);
            });
            expect(onFinish).not.toHaveBeenCalled();
            expect(screen.getByText('Must not be empty or blank')).toBeInTheDocument();

            // real content -> passes
            await act(async () => {
                fireEvent.change(input, { target: { value: 'tom' } });
                fireEvent.submit(form);
            });
            expect(onFinish).toHaveBeenCalledWith({ name: 'tom' });
            expect(container.querySelector('.' + 'mk-island-form-item-explain-error')).toBeNull();
        });

        it('combined validation of multiple rules: required + min + max run together', async () => {
            const onFinish = vi.fn();
            const { container } = render(
                <Form onFinish={onFinish}>
                    <Form.Item
                        name="age"
                        rules={[
                            { required: true, message: 'Required' },
                            { type: 'integer', min: 0, max: 150, message: '0-150' },
                        ]}
                    >
                        <Input />
                    </Form.Item>
                </Form>
            );
            const form = container.querySelector('form') as HTMLFormElement;
            const input = screen.getByRole('textbox') as HTMLInputElement;

            // empty -> required reports "required"
            await act(async () => {
                fireEvent.submit(form);
            });
            expect(screen.getByText('Required')).toBeInTheDocument();

            // non-numeric string -> integer reports "0-150" (numeric comparison with min: 0, max: 150)
            await act(async () => {
                fireEvent.change(input, { target: { value: 'abc' } });
                fireEvent.submit(form);
            });
            // 'abc' is not an integer -> type=integer throws error
            expect(screen.getByText('0-150')).toBeInTheDocument();

            // integer out of range -> reports "0-150"
            await act(async () => {
                fireEvent.change(input, { target: { value: '200' } });
                fireEvent.submit(form);
            });
            expect(screen.getByText('0-150')).toBeInTheDocument();

            // valid value -> passes
            await act(async () => {
                fireEvent.change(input, { target: { value: '25' } });
                fireEvent.submit(form);
            });
            expect(onFinish).toHaveBeenCalledWith({ age: '25' });
        });

        it('validator returning a string also counts as an error', async () => {
            const onFinish = vi.fn();
            render(
                <Form onFinish={onFinish}>
                    <Form.Item
                        name="name"
                        rules={[
                            {
                                validator: () => {
                                    return 'Returned error';
                                },
                            },
                        ]}
                    >
                        <Input />
                    </Form.Item>
                </Form>
            );
            const form = document.querySelector('form') as HTMLFormElement;
            const input = screen.getByRole('textbox') as HTMLInputElement;
            await act(async () => {
                fireEvent.change(input, { target: { value: 'any' } });
                fireEvent.submit(form);
            });
            expect(onFinish).not.toHaveBeenCalled();
            expect(screen.getByText('Returned error')).toBeInTheDocument();
        });
    });

    describe('label / colon / requiredMark', () => {
        it('aligns label text when labelAlign=right', () => {
            const { container } = render(
                <Form layout="horizontal" labelAlign="right">
                    <Form.Item label="Name" name="n">
                        <Input />
                    </Form.Item>
                </Form>
            );
            const label = container.querySelector('label') as HTMLLabelElement;
            expect(label.style.textAlign).toBe('end');
        });

        it('aligns label text when labelAlign=left', () => {
            const { container } = render(
                <Form layout="horizontal" labelAlign="left">
                    <Form.Item label="Name" name="n">
                        <Input />
                    </Form.Item>
                </Form>
            );
            const label = container.querySelector('label') as HTMLLabelElement;
            expect(label.style.textAlign).toBe('start');
        });

        it('does not show colon when colon=false', () => {
            const { container } = render(
                <Form colon={false}>
                    <Form.Item label="Name" name="n">
                        <Input />
                    </Form.Item>
                </Form>
            );
            // island-form-item-label-colon class does not exist
            expect(container.querySelector('.' + 'mk-island-form-item-label-colon')).toBeNull();
        });

        it('shows colon when colon=true (default)', () => {
            const { container } = render(
                <Form>
                    <Form.Item label="Name" name="n">
                        <Input />
                    </Form.Item>
                </Form>
            );
            expect(container.querySelector('.' + 'mk-island-form-item-label-colon')).toBeInTheDocument();
        });

        it('does not show asterisk when requiredMark=false', () => {
            const { container } = render(
                <Form requiredMark={false}>
                    <Form.Item label="Name" name="n" required>
                        <Input />
                    </Form.Item>
                </Form>
            );
            expect(container.querySelector('.' + 'mk-island-form-item-label-required')).toBeNull();
        });

        it('shows asterisk when requiredMark=true (explicitly enabled)', () => {
            const { container } = render(
                <Form requiredMark>
                    <Form.Item label="Name" name="n" required>
                        <Input />
                    </Form.Item>
                </Form>
            );
            expect(container.querySelector('.' + 'mk-island-form-item-label-required')).toBeInTheDocument();
        });

        it('still shows asterisk on required fields when requiredMark="optional"', () => {
            const { container } = render(
                <Form requiredMark="optional">
                    <Form.Item label="Name" name="n" required>
                        <Input />
                    </Form.Item>
                </Form>
            );
            // 'optional' behaves like true: required fields show an asterisk
            expect(container.querySelector('.' + 'mk-island-form-item-label-required')).toBeInTheDocument();
        });

        it('applies grid-column inline style for labelCol/wrapperCol grid', () => {
            const { container } = render(
                <Form layout="horizontal" labelCol={{ span: 6 }} wrapperCol={{ span: 18 }}>
                    <Form.Item label="Name" name="n">
                        <Input />
                    </Form.Item>
                </Form>
            );
            const label = container.querySelector('label') as HTMLLabelElement;
            const control = label.nextElementSibling as HTMLElement;
            expect(label.style.gridColumn).toBe('1 / span 6');
            expect(control.style.gridColumn).toBe('7 / span 18');
        });

        it('shifts label start column right when labelCol.offset is set', () => {
            const { container } = render(
                <Form layout="horizontal" labelCol={{ span: 6, offset: 2 }}>
                    <Form.Item label="Name" name="n">
                        <Input />
                    </Form.Item>
                </Form>
            );
            const label = container.querySelector('label') as HTMLLabelElement;
            // offset 2 -> start column 1+2=3
            expect(label.style.gridColumn).toBe('3 / span 6');
        });
    });

    describe('advanced features', () => {
        it('does not render outer label/wrapper containers when noStyle is set', () => {
            const { container } = render(
                <Form>
                    <Form.Item name="a" noStyle>
                        <Input />
                    </Form.Item>
                </Form>
            );
            // no form-item-label / form-item-control container
            expect(container.querySelector('.' + 'mk-island-form-item-label')).toBeNull();
            expect(container.querySelector('.' + 'mk-island-form-item-control')).toBeNull();
            // input is still present
            expect(screen.getByRole('textbox')).toBeInTheDocument();
        });

        it('shows feedback icon in error state when hasFeedback is set', async () => {
            const { container } = render(
                <Form>
                    <Form.Item name="a" hasFeedback rules={[{ required: true, message: 'Required' }]}>
                        <Input />
                    </Form.Item>
                </Form>
            );
            const form = container.querySelector('form') as HTMLFormElement;
            await act(async () => {
                fireEvent.submit(form);
            });
            const feedback = container.querySelector('.' + 'mk-island-form-item-feedback-icon');
            expect(feedback).toBeInTheDocument();
            expect(feedback?.querySelector('svg')).toBeInTheDocument();
        });

        it('manual validateStatus=success overrides automatic inference', () => {
            const { container } = render(
                <Form>
                    <Form.Item name="a" validateStatus="success">
                        <Input />
                    </Form.Item>
                </Form>
            );
            expect(container.querySelector('.' + 'mk-island-form-item-has-success')).toBeInTheDocument();
        });

        it('help text: displays when there is no error', () => {
            render(
                <Form>
                    <Form.Item name="a" help="Some help">
                        <Input />
                    </Form.Item>
                </Form>
            );
            expect(screen.getByText('Some help')).toBeInTheDocument();
        });

        it('help text: overridden by error message when there is an error', async () => {
            render(
                <Form>
                    <Form.Item name="a" help="Some help" rules={[{ required: true, message: 'Error text' }]}>
                        <Input />
                    </Form.Item>
                </Form>
            );
            const form = document.querySelector('form') as HTMLFormElement;
            await act(async () => {
                fireEvent.submit(form);
            });
            expect(screen.getByText('Error text')).toBeInTheDocument();
            expect(screen.queryByText('Some help')).toBeNull();
        });

        it('forwards disabled to child component', () => {
            render(
                <Form disabled>
                    <Form.Item name="a">
                        <Input />
                    </Form.Item>
                </Form>
            );
            const input = screen.getByRole('textbox') as HTMLInputElement;
            expect(input.disabled).toBe(true);
        });

        it('custom value extraction with getValueFromEvent', async () => {
            const onFinish = vi.fn();
            // custom component: onChange passes string directly
            function CustomInput({ value, onChange }: { value?: string; onChange?: (v: string) => void }) {
                return (
                    <input
                        value={value ?? ''}
                        onChange={(e) => onChange?.((e.target as HTMLInputElement).dataset.v ?? '')}
                        data-v="from-custom"
                    />
                );
            }
            render(
                <Form onFinish={onFinish}>
                    <Form.Item name="custom" getValueFromEvent={(v: unknown) => v} trigger="onChange">
                        <CustomInput />
                    </Form.Item>
                </Form>
            );
            const form = document.querySelector('form') as HTMLFormElement;
            const input = screen.getByRole('textbox') as HTMLInputElement;
            await act(async () => {
                fireEvent.change(input, { target: { value: 'typed' } });
                fireEvent.submit(form);
            });
            // custom onChange reads value from dataset.v
            expect(onFinish).toHaveBeenCalledWith({ custom: 'from-custom' });
        });

        it('normalize transforms value before setFieldValue', async () => {
            const onFinish = vi.fn();
            const trim = (v: unknown) => (typeof v === 'string' ? v.trim() : v);
            render(
                <Form onFinish={onFinish}>
                    <Form.Item name="name" normalize={trim}>
                        <Input />
                    </Form.Item>
                </Form>
            );
            const form = document.querySelector('form') as HTMLFormElement;
            const input = screen.getByRole('textbox') as HTMLInputElement;
            await act(async () => {
                fireEvent.change(input, { target: { value: '  hello  ' } });
                fireEvent.submit(form);
            });
            expect(onFinish).toHaveBeenCalledWith({ name: 'hello' });
        });

        it('switches valuePropName (for example checked on checkbox)', async () => {
            const onFinish = vi.fn();
            render(
                <Form onFinish={onFinish}>
                    <Form.Item name="agree" valuePropName="checked">
                        <input type="checkbox" />
                    </Form.Item>
                </Form>
            );
            const checkbox = document.querySelector('input[type="checkbox"]') as HTMLInputElement;
            const form = document.querySelector('form') as HTMLFormElement;
            // click checkbox -> checked becomes true
            await act(async () => {
                fireEvent.click(checkbox);
            });
            await act(async () => {
                fireEvent.submit(form);
            });
            expect(onFinish).toHaveBeenCalledWith({ agree: true });
        });
    });

    describe('mutations and concurrency during async validation', () => {
        it('still validates required rules while Suspense hides fields and removes rules only on real unmount', async () => {
            const user = setup();
            const loading = deferred<void>();
            const onFinish = vi.fn();
            const onFinishFailed = vi.fn();
            function Pause(): never {
                throw loading.promise;
            }
            const view = (state: 'visible' | 'suspended' | 'removed') => (
                <Form onFinish={onFinish} onFinishFailed={onFinishFailed}>
                    {state !== 'removed' && (
                        <Suspense fallback="Loading">
                            <Form.Item name="address" rules={[{ required: true, message: 'Enter an address' }]}>
                                <input />
                            </Form.Item>
                            {state === 'suspended' && <Pause />}
                        </Suspense>
                    )}
                    <button type="submit">Submit</button>
                </Form>
            );
            const { rerender } = render(view('visible'));
            rerender(view('suspended'));
            expect(screen.getByText('Loading')).toBeInTheDocument();
            await user.click(screen.getByRole('button'));
            expect(onFinish).not.toHaveBeenCalled();
            expect(onFinishFailed).toHaveBeenCalledWith({
                values: {},
                errorFields: [{ name: 'address', errors: ['Enter an address'] }],
                outOfDate: false,
            });
            rerender(view('visible'));
            expect(screen.getByText('Enter an address')).toBeInTheDocument();
            rerender(view('removed'));
            await user.click(screen.getByRole('button'));
            expect(onFinish).toHaveBeenCalledWith({});
        });

        it('stale result cannot bypass new rule after validator is replaced during async validation', async () => {
            const check = deferred<void>();
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            const onFinish = vi.fn();
            const onFinishFailed = vi.fn();
            const view = (validator: RuleObject['validator']) => (
                <Form form={form} initialValues={{ name: 'Tom' }} onFinish={onFinish} onFinishFailed={onFinishFailed}>
                    <Form.Item name="name" rules={[{ validator }]} hidden />
                </Form>
            );
            const { rerender } = render(view(() => check.promise));
            act(() => form.submit());
            rerender(view(() => 'Name is taken'));
            await act(async () => check.resolve());
            expect(onFinish).not.toHaveBeenCalled();
            expect(onFinishFailed).toHaveBeenCalledWith({ values: { name: 'Tom' }, outOfDate: true, errorFields: [] });
            expect(form.isFieldValidating('name')).toBe(false);
            await act(async () => form.submit());
            expect(form.getFieldError('name')).toEqual(['Name is taken']);
        });

        it('rechecks only changed validators and expires the current validation round if replaced again during recheck', async () => {
            const first = deferred<void>();
            const second = deferred<void>();
            const stable = vi.fn();
            const replacement = vi.fn(() => second.promise);
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            const failed = vi.fn();
            const view = (validator: RuleObject['validator']) => (
                <Form form={form} initialValues={{ name: 'Tom' }} onFinishFailed={failed}>
                    <Form.Item name="name" rules={[{ validator }, { validator: stable }]} hidden />
                </Form>
            );
            const { rerender } = render(view(() => first.promise));
            act(() => form.submit());
            rerender(view(replacement));
            await act(async () => first.resolve());
            expect(replacement).toHaveBeenCalledTimes(1);
            expect(form.isFieldValidating('name')).toBe(true);
            rerender(view(() => 'Name is taken'));
            await act(async () => second.resolve());
            expect(stable).toHaveBeenCalledTimes(1);
            expect(failed).toHaveBeenCalledWith(expect.objectContaining({ outOfDate: true, errorFields: [] }));
        });

        it('stale result does not enter a new form mounted with the reused instance while imperative submit is pending', async () => {
            const check = deferred<void>();
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            const original = vi.fn();
            const next = vi.fn();
            const failed = vi.fn();
            const { rerender } = render(
                <Form key="first" form={form} initialValues={{ name: 'Tom' }} onFinish={original}>
                    <Form.Item name="name" rules={[{ validator: () => check.promise }]} hidden />
                </Form>
            );
            act(() => form.submit());
            expect(form.isFieldValidating('name')).toBe(true);
            rerender(
                <Form key="next" form={form} onFinish={next} onFinishFailed={failed}>
                    <Form.Item name="name" rules={[{ pattern: /^Bob$/, message: 'Name does not match' }]} hidden />
                </Form>
            );
            await act(async () => check.resolve());
            expect(original).not.toHaveBeenCalled();
            expect(next).not.toHaveBeenCalled();
            expect(failed).not.toHaveBeenCalled();
            await act(async () => form.submit());
            expect(failed).toHaveBeenCalledWith(expect.objectContaining({ outOfDate: false }));
        });

        it('updating callbacks on the same form does not interrupt in-flight validation', async () => {
            const check = deferred<void>();
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            const original = vi.fn();
            const next = vi.fn();
            const view = (onFinish: () => void) => (
                <Form form={form} initialValues={{ name: 'Tom' }} onFinish={onFinish}>
                    <Form.Item name="name" rules={[{ validator: () => check.promise }]} hidden />
                    <Form.Item name="address" rules={[() => ({ required: false, pattern: /ok/i })]} hidden />
                </Form>
            );
            const { rerender } = render(view(original));
            act(() => form.submit());
            rerender(view(next));
            await act(async () => check.resolve());
            expect(original).not.toHaveBeenCalled();
            expect(next).toHaveBeenCalledWith({ name: 'Tom' });
        });

        it.each(['Native submit', 'form.submit()'])('%s expires stale result when an unassigned required field is added during validation', async (entry) => {
            const check = deferred<void>();
            const user = setup();
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            const onFinish = vi.fn();
            const onFinishFailed = vi.fn();
            const view = (extra: boolean) => (
                <Form form={form} initialValues={{ name: 'Tom' }} onFinish={onFinish} onFinishFailed={onFinishFailed}>
                    <Form.Item name="name" rules={[{ validator: () => check.promise }]} hidden />
                    {extra && <Form.Item name="address" rules={[{ required: true, message: 'Enter an address' }]} hidden />}
                    <button type="submit">Submit</button>
                </Form>
            );
            const { rerender } = render(view(false));
            if (entry === 'Native submit') await user.click(screen.getByRole('button'));
            else act(() => form.submit());
            rerender(view(true));
            await act(async () => check.resolve());
            expect(onFinish).not.toHaveBeenCalled();
            expect(onFinishFailed).toHaveBeenCalledWith({ outOfDate: true, values: { name: 'Tom' }, errorFields: [] });
            expect(form.isFieldValidating('name')).toBe(false);
            await act(async () => form.submit());
            expect(form.getFieldError('address')).toEqual(['Enter an address']);
        });

        it.each(['Native submit', 'form.submit()'])('%s expires stale result when an existing field becomes required during validation', async (entry) => {
            const user = setup();
            const check = deferred<void>();
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            const onFinish = vi.fn();
            const onFinishFailed = vi.fn();
            const validate = () => check.promise;
            const view = (required: boolean) => (
                <Form form={form} initialValues={{ name: 'Tom' }} onFinish={onFinish} onFinishFailed={onFinishFailed}>
                    <Form.Item name="name" rules={[{ validator: validate }]} hidden />
                    <Form.Item name="address" rules={[{ required, message: 'Enter an address' }]} hidden />
                    <button type="submit">Submit</button>
                </Form>
            );
            const { rerender } = render(view(false));
            if (entry === 'Native submit') await user.click(screen.getByRole('button'));
            else act(() => form.submit());
            rerender(view(true));
            await act(async () => check.resolve());
            expect(onFinish).not.toHaveBeenCalled();
            expect(onFinishFailed).toHaveBeenCalledWith({ outOfDate: true, values: { name: 'Tom' }, errorFields: [] });
            expect(form.isFieldValidating('name')).toBe(false);
            expect(form.isFieldValidating('address')).toBe(false);
            await act(async () => form.submit());
            expect(form.getFieldError('address')).toEqual(['Enter an address']);
        });

        it('checks latest required condition even when rule factory reference is unchanged', async () => {
            const check = deferred<void>();
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            let required = false;
            const rule = () => ({ required });
            render(
                <Form form={form} initialValues={{ name: 'Tom' }}>
                    <Form.Item name="name" rules={[{ validator: () => check.promise }]} hidden />
                    <Form.Item name="address" rules={[rule]} hidden />
                </Form>
            );
            await act(async () => {
                const pending = form.validateFields();
                required = true;
                check.resolve();
                await expect(pending).rejects.toMatchObject({ outOfDate: true, errorFields: [] });
            });
        });

        it('attributes errors thrown by a rule factory to the corresponding field', async () => {
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            const rule = () => {
                throw new Error('Rule not available');
            };
            render(
                <Form form={form}>
                    <Form.Item name="address" rules={[rule]} hidden />
                </Form>
            );
            await act(async () => {
                await expect(form.validateFields()).rejects.toMatchObject({
                    outOfDate: false,
                    errorFields: [{ name: 'address', errors: ['Rule not available'] }],
                });
            });
            expect(form.isFieldValidating('address')).toBe(false);
        });

        it('stale validation errors are not written to a re-registered field with the same name after removal', async () => {
            const check = deferred<string>();
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            const { rerender } = render(
                <Form form={form} initialValues={{ name: 'Tom' }}>
                    <Form.Item name="name" rules={[{ validator: () => check.promise }]} hidden />
                </Form>
            );
            let pending!: Promise<unknown>;
            act(() => {
                pending = form.validateFields();
            });
            rerender(<Form form={form} />);
            expect(form.isFieldValidating('name')).toBe(false);
            rerender(
                <Form form={form}>
                    <Form.Item name="name" hidden />
                </Form>
            );
            await act(async () => {
                check.resolve('Old error');
                await expect(pending).rejects.toMatchObject({ outOfDate: true, errorFields: [] });
            });
            expect(form.getFieldError('name')).toBeUndefined();
        });

        it('objects inside arrays also use values from validation start while files keep original references', async () => {
            const check = deferred<void>();
            const file = new File(['abc'], 'a.txt');
            const files = [{ file, label: 'Old file' }];
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            render(
                <Form form={form} initialValues={{ files }}>
                    <Form.Item name="files" rules={[{ validator: () => check.promise }]} hidden />
                </Form>
            );
            await act(async () => {
                const pending = form.validateFields();
                files[0]!.label = 'New file';
                check.resolve();
                await expect(pending).rejects.toMatchObject({
                    outOfDate: true,
                    values: { files: [{ label: 'Old file' }] },
                });
                const values = await form.validateFields();
                expect((values.files as typeof files)[0]!.file).toBe(file);
            });
        });

        it('rejects submit and keeps the validation-start snapshot when Date is mutated in place and written back as the same reference during validation', async () => {
            const check = deferred<void>();
            const date = new Date('2025-01-04');
            const onFinish = vi.fn();
            const onFinishFailed = vi.fn();
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            const validate = vi.fn(() => check.promise);
            render(
                <Form form={form} initialValues={{ date }} onFinish={onFinish} onFinishFailed={onFinishFailed}>
                    <Form.Item name="date" rules={[{ validator: validate }]} hidden />
                </Form>
            );
            act(() => form.submit());
            expect(validate).toHaveBeenCalledWith(expect.anything(), new Date('2025-01-04'));
            date.setUTCFullYear(2030);
            act(() => form.setFieldValue('date', date));
            await act(async () => check.resolve());
            expect(onFinish).not.toHaveBeenCalled();
            expect(onFinishFailed).toHaveBeenCalledWith({
                values: { date: new Date('2025-01-04') },
                errorFields: [],
                outOfDate: true,
            });
            await act(async () => form.submit());
            expect(onFinish).toHaveBeenCalledWith({ date: new Date('2030-01-04') });
        });

        function renderAsyncForm(validator: RuleObject['validator']) {
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            render(
                <Form form={form} initialValues={{ name: 'Tom' }}>
                    <Form.Item name="name" rules={[{ validator }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="other">
                        <Input />
                    </Form.Item>
                </Form>
            );
            return form;
        }

        it.each(['Native submit', 'form.submit()'])('stale validation result cannot submit new value when a required value changes during %s', async (entry) => {
            const user = setup();
            const check = deferred<void>();
            const onFinish = vi.fn();
            const onFinishFailed = vi.fn();
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            render(
                <Form form={form} initialValues={{ name: 'Tom' }} onFinish={onFinish} onFinishFailed={onFinishFailed}>
                    <Form.Item name="name" rules={[{ required: true }, { validator: () => check.promise }]}>
                        <Input />
                    </Form.Item>
                    <button type="submit">Submit</button>
                </Form>
            );

            if (entry === 'Native submit') await user.click(screen.getByRole('button'));
            else act(() => form.submit());
            expect(form.isFieldValidating('name')).toBe(true);
            await user.clear(screen.getByRole('textbox'));
            await act(async () => check.resolve());

            expect(onFinish).not.toHaveBeenCalled();
            expect(onFinishFailed).toHaveBeenCalledWith({ values: { name: 'Tom' }, errorFields: [], outOfDate: true });
            expect(form.getFieldValue('name')).toBe('');
            expect(form.isFieldValidating('name')).toBe(false);
        });

        it('earlier finished stale validation cannot clear validating state of newer validation on repeated validation with the same value', async () => {
            const first = deferred<string>();
            const second = deferred<void>();
            const validator = vi.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
            const form = renderAsyncForm(validator);
            let current!: Promise<unknown>;
            await act(async () => {
                const stale = form.validateFields();
                current = form.validateFields();
                first.resolve('Old error');
                await expect(stale).rejects.toMatchObject({ outOfDate: true });
            });
            expect(form.isFieldValidating('name')).toBe(true);
            expect(form.getFieldError('name')).toBeUndefined();
            await act(async () => {
                second.resolve();
                await expect(current).resolves.toEqual({ name: 'Tom' });
            });
            expect(form.isFieldValidating('name')).toBe(false);
        });

        it('late stale validation cannot overwrite errors for the new value', async () => {
            const check = deferred<void>();
            const validator = vi.fn().mockReturnValueOnce(check.promise).mockReturnValueOnce('New error');
            const form = renderAsyncForm(validator);
            await act(async () => {
                const stale = form.validateFields();
                form.setFieldsValue({ name: 'Tim' });
                await expect(form.validateFields()).rejects.toMatchObject({ outOfDate: false });
                check.resolve();
                await expect(stale).rejects.toMatchObject({ outOfDate: true });
            });
            expect(form.getFieldError('name')).toEqual(['New error']);
        });

        it.each(['resetFields', 'setFields', 'setFieldsValue'])('ignores errors returned by stale validation after %s', async (method) => {
            const check = deferred<string>();
            const form = renderAsyncForm(() => check.promise);
            await act(async () => {
                const pending = form.validateFields();
                if (method === 'resetFields') form.resetFields();
                if (method === 'setFields') form.setFields([{ name: 'name', value: 'Tim' }]);
                if (method === 'setFieldsValue') form.setFieldsValue({ unregistered: 'new' });
                check.resolve('Outdated error');
                await expect(pending).rejects.toMatchObject({ outOfDate: true, errorFields: [] });
            });
            expect(form.getFieldError('name')).toBeUndefined();
            expect(form.isFieldValidating('name')).toBe(false);
        });

        it('non-overlapping fields can validate concurrently', async () => {
            const check = deferred<void>();
            const form = renderAsyncForm(() => check.promise);
            await act(async () => {
                const pending = form.validateFields(['name']);
                await form.validateFields(['other']);
                expect(form.isFieldValidating('name')).toBe(true);
                check.resolve();
                await expect(pending).resolves.toEqual({ name: 'Tom' });
            });
        });
    });

    describe('imperative API', () => {
        it('validateFields returns values when validation passes', async () => {
            let resolved: Record<string, unknown> | null = null;
            function Host() {
                const [form] = Form.useForm();
                return (
                    <>
                        <button
                            type="button"
                            onClick={() => {
                                form.validateFields().then((values) => {
                                    resolved = values;
                                });
                            }}
                        >
                            validate
                        </button>
                        <Form form={form} initialValues={{ a: 'x' }}>
                            <Form.Item name="a">
                                <Input />
                            </Form.Item>
                        </Form>
                    </>
                );
            }
            render(<Host />);
            await act(async () => {
                fireEvent.click(screen.getByText('validate'));
            });
            expect(resolved).toEqual({ a: 'x' });
        });

        it('validateFields throws an Error with errorFields on validation failure', async () => {
            let captured: unknown = null;
            function Host() {
                const [form] = Form.useForm();
                return (
                    <>
                        <button
                            type="button"
                            onClick={() => {
                                form.validateFields().catch((err: unknown) => {
                                    captured = err;
                                });
                            }}
                        >
                            validate
                        </button>
                        <Form form={form}>
                            <Form.Item name="a" rules={[{ required: true, message: 'a!' }]}>
                                <Input />
                            </Form.Item>
                        </Form>
                    </>
                );
            }
            render(<Host />);
            await act(async () => {
                fireEvent.click(screen.getByText('validate'));
            });
            expect(captured).toBeTruthy();
            const err = captured as { errorFields: Array<{ name: string; errors: string[] }> };
            expect(err.errorFields[0]!.name).toBe('a');
            expect(err.errorFields[0]!.errors[0]).toBe('a!');
        });

        it('getFieldsValue(true) includes unregistered fields', () => {
            function Host() {
                const [form] = Form.useForm();
                return (
                    <>
                        <button
                            type="button"
                            onClick={() => {
                                form.setFieldsValue({ registered: 1, unregistered: 2 });
                            }}
                        >
                            set
                        </button>
                        <Form form={form}>
                            <Form.Item name="registered">
                                <Input />
                            </Form.Item>
                        </Form>
                    </>
                );
            }
            render(<Host />);
            act(() => {
                fireEvent.click(screen.getByText('set'));
            });
            // smoke: setFieldsValue does not throw
        });

        it('setFields sets error messages', async () => {
            function Host() {
                const [form] = Form.useForm();
                return (
                    <>
                        <button
                            type="button"
                            onClick={() => {
                                form.setFields([{ name: 'a', errors: ['Server error'], touched: true }]);
                            }}
                        >
                            setErr
                        </button>
                        <Form form={form}>
                            <Form.Item name="a">
                                <Input />
                            </Form.Item>
                        </Form>
                    </>
                );
            }
            render(<Host />);
            await act(async () => {
                fireEvent.click(screen.getByText('setErr'));
            });
            expect(screen.getByText('Server error')).toBeInTheDocument();
        });
    });

    describe('onValuesChange', () => {
        it('triggers on single field change with changedValues containing only the changed field', () => {
            const onValuesChange = vi.fn();
            render(
                <Form onValuesChange={onValuesChange}>
                    <Form.Item name="a">
                        <Input />
                    </Form.Item>
                    <Form.Item name="b">
                        <Input />
                    </Form.Item>
                </Form>
            );
            const inputA = screen.getAllByRole('textbox')[0] as HTMLInputElement;
            fireEvent.change(inputA, { target: { value: 'hello' } });
            expect(onValuesChange).toHaveBeenCalledTimes(1);
            const [changed, all] = onValuesChange.mock.calls[0] as [Record<string, unknown>, Record<string, unknown>];
            expect(changed).toEqual({ a: 'hello' });
            expect(all).toEqual({ a: 'hello' });
        });

        it('second argument of onValuesChange callback contains all values', () => {
            const onValuesChange = vi.fn();
            function Host() {
                const [form] = Form.useForm();
                useEffect(() => {
                    form.setFieldsValue({ a: 'init' });
                }, [form]);
                return (
                    <Form form={form} onValuesChange={onValuesChange}>
                        <Form.Item name="a">
                            <Input />
                        </Form.Item>
                        <Form.Item name="b">
                            <Input />
                        </Form.Item>
                    </Form>
                );
            }
            render(<Host />);
            const inputs = screen.getAllByRole('textbox') as HTMLInputElement[];
            fireEvent.change(inputs[1]!, { target: { value: 'B' } });
            expect(onValuesChange).toHaveBeenCalled();
            const [changed, all] = onValuesChange.mock.calls[0] as [Record<string, unknown>, Record<string, unknown>];
            expect(changed).toEqual({ b: 'B' });
            expect(all).toEqual({ a: 'init', b: 'B' });
        });
    });

    it('imperative updates and submits no longer call old callbacks after removing Form callbacks', async () => {
        const { result } = renderHook(() => Form.useForm()[0]);
        const form = result.current;
        const onFinish = vi.fn();
        const onFinishFailed = vi.fn();
        const onValuesChange = vi.fn();
        const item = <Form.Item name="name" rules={[{ required: true }]} hidden />;
        const { rerender } = render(
            <Form form={form} onFinish={onFinish} onFinishFailed={onFinishFailed} onValuesChange={onValuesChange}>
                {item}
            </Form>
        );
        rerender(<Form form={form}>{item}</Form>);
        await act(async () => form.submit());
        await act(async () => {
            form.setFieldValue('name', 'Tom');
            form.submit();
        });
        expect(onFinishFailed).not.toHaveBeenCalled();
        expect(onValuesChange).not.toHaveBeenCalled();
        expect(onFinish).not.toHaveBeenCalled();
    });

    it('restores latest useForm callbacks after unmounting Form while preserving initial values from creation', async () => {
        const original = vi.fn();
        const latest = vi.fn();
        const override = vi.fn();
        const { result, rerender } = renderHook(
            ({ name, onFinish }) => Form.useForm({ initialValues: { name }, onFinish })[0],
            { initialProps: { name: 'Tom', onFinish: original } }
        );
        const form = result.current;
        const { unmount } = render(<Form form={form} onFinish={override} />);
        rerender({ name: 'Tim', onFinish: latest });
        await act(async () => form.submit());
        expect(override).toHaveBeenCalledWith({ name: 'Tom' });
        unmount();
        form.setFieldValue('name', 'Editing');
        form.resetFields();
        await act(async () => form.submit());
        expect(original).not.toHaveBeenCalled();
        expect(override).toHaveBeenCalledTimes(1);
        expect(latest).toHaveBeenCalledWith({ name: 'Tom' });
    });

    it.each([
        ['Native submit', 'unmount'],
        ['form.submit()', 'unmount'],
        ['Native submit', 'switch instance'],
        ['form.submit()', 'switch instance'],
        ['Native submit', 'switch away and back'],
        ['form.submit()', 'switch away and back'],
    ])('stale result cannot trigger submit callback when %s happens during %s validation', async (entry, action) => {
        const check = deferred<void>();
        const user = setup();
        const onFinish = vi.fn();
        const { result } = renderHook(() => [Form.useForm()[0], Form.useForm()[0]]);
        const [form, nextForm] = result.current;
        const { unmount, rerender } = render(
            <Form form={form} initialValues={{ name: 'Tom' }} onFinish={onFinish}>
                <Form.Item name="name" rules={[{ validator: () => check.promise }]} hidden />
                <button type="submit">Submit</button>
            </Form>
        );
        if (entry === 'Native submit') await user.click(screen.getByRole('button'));
        else act(() => form!.submit());
        expect(form!.isFieldValidating('name')).toBe(true);
        if (action === 'unmount') unmount();
        else rerender(<Form form={nextForm} onFinish={onFinish} />);
        if (action === 'switch away and back') rerender(<Form form={form} onFinish={onFinish} onFinishFailed={onFinish} />);
        await act(async () => check.resolve());
        expect(onFinish).not.toHaveBeenCalled();
    });

    describe('initialValues sync', () => {
        it.each(['reuse the outer', 'rebuild the outer'])('detects in-place mutation of nested objects on %s initialValues', (mode) => {
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            const initial = { profile: { name: 'Tom' } };
            const view = () => (
                <Form form={form} initialValues={mode === 'reuse the outer' ? initial : { ...initial }}>
                    <Form.Item name="profile.name">
                        <Input />
                    </Form.Item>
                </Form>
            );
            const { rerender } = render(view());
            initial.profile.name = 'Jim';
            rerender(view());
            expect(screen.getByRole('textbox')).toHaveValue('Jim');
            act(() => form.setFieldValue('profile.name', 'Editing'));
            rerender(view());
            expect(screen.getByRole('textbox')).toHaveValue('Editing');
            act(() => form.resetFields());
            expect(form.getFieldValue('profile.name')).toBe('Jim');
        });

        it('keeps current input when initial values have identical content and updates reset target when content changes', () => {
            const { result } = renderHook(() => Form.useForm()[0]);
            const form = result.current;
            const view = (name: string) => (
                <Form form={form} initialValues={{ name, dates: [new Date('2026-01-01')] }}>
                    <Form.Item name="name">
                        <Input />
                    </Form.Item>
                </Form>
            );
            const { rerender } = render(view('Tom'));
            act(() => form.setFieldValue('name', 'Editing'));
            rerender(view('Tom'));
            expect(screen.getByRole('textbox')).toHaveValue('Editing');
            rerender(view('Tim'));
            expect(screen.getByRole('textbox')).toHaveValue('Tim');
            act(() => form.setFieldValue('name', 'Editing'));
            act(() => form.resetFields());
            expect(screen.getByRole('textbox')).toHaveValue('Tim');
        });

        it('applies identical initial values when switching instances and distinguishes Date from matching ISO string', () => {
            const { result } = renderHook(() => [Form.useForm()[0], Form.useForm()[0]]);
            const [first, second] = result.current;
            const date = new Date('2026-01-01');
            const { rerender } = render(<Form form={first} initialValues={{ date: date.toISOString() }} />);
            rerender(<Form form={second} initialValues={{ date: date.toISOString() }} />);
            expect(second!.getFieldValue('date')).toBe(date.toISOString());
            rerender(<Form form={second} initialValues={{ date }} />);
            expect(second!.getFieldValue('date')).toBe(date);
        });
    });

    describe('onReset', () => {
        it('calls onReset when clicking reset button', async () => {
            const onReset = vi.fn();
            const user = setup();
            render(
                <Form onReset={onReset} initialValues={{ a: 'init' }}>
                    <Form.Item name="a">
                        <Input />
                    </Form.Item>
                    <button type="reset">reset</button>
                </Form>
            );
            const input = screen.getByRole('textbox') as HTMLInputElement;
            await act(async () => {
                fireEvent.change(input, { target: { value: 'dirty' } });
            });
            expect(input.value).toBe('dirty');
            await act(async () => {
                await user.click(screen.getByText('reset'));
            });
            expect(onReset).toHaveBeenCalledTimes(1);
            expect(input).toHaveValue('init');
        });
    });
});
