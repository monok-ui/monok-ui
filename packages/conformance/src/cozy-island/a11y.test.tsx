/**
 * a11y smoke test - automated axe-core checks for all components
 * --------------------------------------------------------------------------
 * Purpose:
 *   Serves as the "accessibility baseline" across all components, running a round of automated WCAG 2.1 AA
 *   axe-core rules to catch issues like "forgot to write aria-label" in CI.
 *
 * Entry strategy:
 *   - Single file / single entry point, one it() per component - adding a new component only requires one case
 *   - Render a "typical usage" snapshot for each component, run axe(), assert 0 violations
 *   - Portal-rendered components (Modal / Drawer / Notification) must set the axe root
 *     node to document.body, otherwise portal output (mounted on body, outside the container) cannot be scanned
 *
 * CI entry:
 *   `npm run ci` runs accessibility checks via test:run; you can also run `npm run test:a11y` standalone.
 *
 * Known rule differences (disabled in axeOptions):
 *   - color-contrast          jsdom does not compute styles, so it never passes
 *   - landmark-one-main       a single-component test is not a full page
 *   - page-has-heading-one    a single-component test is not a full page
 *   - region                  portal-rendered content is outside the main document flow
 *   - bypass                  a single-component test has no skip link
 *   - document-title          a single-component test has no title
 *   - html-has-lang           jsdom <html> has no lang
 *   - html-lang-valid         same as above
 *   - meta-viewport           N/A
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, type RenderResult } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import React from 'react';

import { Button } from '@monok-ui/cozy-island/react/button';
import { Background } from '@monok-ui/cozy-island/react/background';
import { Card } from '@monok-ui/cozy-island/react/card';
import { Checkbox } from '@monok-ui/cozy-island/react/checkbox';
import { CodeBlock } from '@monok-ui/cozy-island/react/code-block';
import { Carousel } from '@monok-ui/cozy-island/react/carousel';
import { Collapse } from '@monok-ui/cozy-island/react/collapse';
import { Cursor } from '@monok-ui/cozy-island/react/cursor';
import { Countdown } from '@monok-ui/cozy-island/react/countdown';
import { CountUp } from '@monok-ui/cozy-island/react/count-up';
import { Time } from '@monok-ui/cozy-island/react/time';
import { Calendar } from '@monok-ui/cozy-island/react/calendar';
import { DatePicker } from '@monok-ui/cozy-island/react/date-picker';
import { Divider } from '@monok-ui/cozy-island/react/divider';
import { Loading } from '@monok-ui/cozy-island/react/loading';
import { Drawer } from '@monok-ui/cozy-island/react/drawer';
import { Footer } from '@monok-ui/cozy-island/react/footer';
import { Form, FormItem } from '@monok-ui/cozy-island/react/form';
import { Image } from '@monok-ui/cozy-island/react/image';
import { Avatar, AvatarGroup } from '@monok-ui/cozy-island/react/avatar';
import { Badge } from '@monok-ui/cozy-island/react/badge';
import { Input } from '@monok-ui/cozy-island/react/input';
import { Modal } from '@monok-ui/cozy-island/react/modal';
import { Notification } from '@monok-ui/cozy-island/react/notification';
import { Progress } from '@monok-ui/cozy-island/react/progress';
import { Radio } from '@monok-ui/cozy-island/react/radio';
import { Rate } from '@monok-ui/cozy-island/react/rate';
import { Select } from '@monok-ui/cozy-island/react/select';
import { Switch } from '@monok-ui/cozy-island/react/switch';
import { Table } from '@monok-ui/cozy-island/react/table';
import { Tabs } from '@monok-ui/cozy-island/react/tabs';
import { Tag } from '@monok-ui/cozy-island/react/tag';
import { TimePicker } from '@monok-ui/cozy-island/react/time-picker';
import { Title } from '@monok-ui/cozy-island/react/title';
import { Tooltip } from '@monok-ui/cozy-island/react/tooltip';
import { Typewriter } from '@monok-ui/cozy-island/react/typewriter';
import { NoData } from '@monok-ui/cozy-island/react/no-data';
import { Scrollbar } from '@monok-ui/cozy-island/react/scrollbar';
import { UptimeBar } from '@monok-ui/cozy-island/react/uptime-bar';

afterEach(() => {
    cleanup();
    // remove root nodes mounted on document.body by the Notification imperative API
    Notification.destroy();
});

// ---------------------------------------------------------------------------
// axe configuration
// ---------------------------------------------------------------------------

/**
 * global rules not applicable to single-component tests (see file header comment)
 * not placed in setup.ts because only this file uses axe - avoids polluting the other 28 tests
 */
const axeOptions: axe.RunOptions = {
    rules: {
        'color-contrast': { enabled: false },
        'landmark-one-main': { enabled: false },
        'page-has-heading-one': { enabled: false },
        region: { enabled: false },
        bypass: { enabled: false },
        'document-title': { enabled: false },
        'html-has-lang': { enabled: false },
        'html-lang-valid': { enabled: false },
        'meta-viewport': { enabled: false },
    },
};

/**
 * formats axe violations into a readable multiline string so assertion failures show at a glance which component and rule failed
 */
function formatViolations(violations: axe.Result[]): string {
    if (violations.length === 0) return '  (no violations)';
    return violations
        .map(
            (v) =>
                `  - [${v.impact ?? 'unknown'}] ${v.id}: ${v.help}\n` +
                v.nodes
                    .slice(0, 3)
                    .map((n) => `      target: ${n.target.join(' ')}\n      html: ${n.html.slice(0, 200)}`)
                    .join('\n')
        )
        .join('\n');
}

/**
 * runs axe - accepts an RTL render result or document.body (for portal components)
 * uses throw new Error to list all violations instead of failing on the first expect, making PR review easier
 */
async function expectNoA11yViolations(root: Element | Document, label: string): Promise<void> {
    const results = await axe.run(root, axeOptions);
    if (results.violations.length > 0) {
        throw new Error(
            `[a11y:${label}] ${results.violations.length} violation(s):\n${formatViolations(results.violations)}`
        );
    }
    expect(results.violations).toEqual([]);
}

/** gets the render container - for simple components */
function containerOf(r: RenderResult): HTMLElement {
    return r.container;
}

// ---------------------------------------------------------------------------
// test suite
// ---------------------------------------------------------------------------

describe('a11y smoke / automated axe-core checks for all components', () => {
    it('Button', async () => {
        const r = render(<Button>Confirm</Button>);
        await expectNoA11yViolations(containerOf(r), 'Button');
    });

    it('Background (decorative background container)', async () => {
        const r = render(<Background type="sprinkles">Content</Background>);
        await expectNoA11yViolations(containerOf(r), 'Background');
    });

    it('Switch (with aria-label)', async () => {
        const r = render(<Switch aria-label="Turn on notifications" />);
        await expectNoA11yViolations(containerOf(r), 'Switch');
    });

    it('Radio (with visible label)', async () => {
        const r = render(
            <Radio
                defaultValue="a"
                options={[
                    { label: 'Option A', value: 'a' },
                    { label: 'Option B', value: 'b' },
                ]}
            />
        );
        await expectNoA11yViolations(containerOf(r), 'Radio');
    });

    it('Checkbox (with visible label)', async () => {
        const r = render(
            <Checkbox
                defaultValue={['a']}
                options={[
                    { label: 'Option A', value: 'a' },
                    { label: 'Option B', value: 'b' },
                ]}
            />
        );
        await expectNoA11yViolations(containerOf(r), 'Checkbox');
    });

    it('Rate (interactive rating)', async () => {
        const r = render(<Rate defaultValue={3} aria-label="Rate the island" />);
        await expectNoA11yViolations(containerOf(r), 'Rate');
    });

    it('Rate (read-only rating)', async () => {
        const r = render(<Rate defaultValue={4} readonly aria-label="Rate the island" />);
        await expectNoA11yViolations(containerOf(r), 'Rate readonly');
    });

    it('Tabs (with label list)', async () => {
        const r = render(
            <Tabs
                items={[
                    { key: '1', label: 'One', children: 'First content' },
                    { key: '2', label: 'Two', children: 'Second content' },
                ]}
                aria-label="Category"
            />
        );
        await expectNoA11yViolations(containerOf(r), 'Tabs');
    });

    it('Collapse (with question text)', async () => {
        const r = render(
            <Collapse question="What is a cozy island look?" answer="A warm and simple look in natural colors." />
        );
        await expectNoA11yViolations(containerOf(r), 'Collapse');
    });

    it('Tooltip (children have visible text)', async () => {
        const r = render(
            <Tooltip title="A hint">
                <Button>Hover me</Button>
            </Tooltip>
        );
        await expectNoA11yViolations(containerOf(r), 'Tooltip');
    });

    // -------- form fields --------

    it('Input (should have violation without label)', async () => {
        // intentionally omit label: first run exposes the "bare input has no accessible name" issue
        const r = render(<Input placeholder="Type here" />);
        await expectNoA11yViolations(containerOf(r), 'Input');
    });

    it('Input (with label htmlFor)', async () => {
        const r = render(
            <div>
                <label htmlFor="test-input">User name</label>
                <Input id="test-input" />
            </div>
        );
        await expectNoA11yViolations(containerOf(r), 'Input+label');
    });

    it('Select (with aria-label)', async () => {
        const r = render(
            <Select
                aria-label="Choose a fruit"
                value="a"
                onChange={() => {}}
                options={[
                    { key: 'a', label: 'Apple' },
                    { key: 'b', label: 'Banana' },
                ]}
            />
        );
        await expectNoA11yViolations(containerOf(r), 'Select');
    });

    it('Select allowClear (with aria-label, value selected)', async () => {
        const r = render(
            <Select
                aria-label="Choose a fruit"
                value="a"
                allowClear
                onChange={() => {}}
                options={[
                    { key: 'a', label: 'Apple' },
                    { key: 'b', label: 'Banana' },
                ]}
            />
        );
        await expectNoA11yViolations(containerOf(r), 'Select allowClear');
    });

    it('Select showSearch (with aria-label, open and matched)', async () => {
        const user = userEvent.setup();
        render(
            <Select
                aria-label="Choose a fruit"
                value=""
                showSearch
                onChange={() => {}}
                options={[
                    { key: 'a', label: 'Apple' },
                    { key: 'b', label: 'Banana' },
                ]}
            />
        );
        const input = screen.getByRole('combobox');
        input.focus();
        await user.keyboard('{ArrowDown}');
        expect(screen.getByRole('option', { name: 'Apple' })).toBeInTheDocument();
        await expectNoA11yViolations(document.body, 'Select showSearch');
    });

    it('Select showSearch (open with empty filter result -> empty state)', async () => {
        const user = userEvent.setup();
        render(
            <Select
                aria-label="Choose a fruit"
                value=""
                showSearch
                onChange={() => {}}
                options={[
                    { key: 'a', label: 'Apple' },
                    { key: 'b', label: 'Banana' },
                ]}
            />
        );
        const input = screen.getByRole('combobox');
        input.focus();
        await user.keyboard('{ArrowDown}');
        await user.type(input, 'zzz', { skipClick: true });
        expect(screen.getByRole('option', { name: 'No data' })).toBeInTheDocument();
        await expectNoA11yViolations(document.body, 'Select showSearch empty');
    });

    it('DatePicker (with aria-label, panel open)', async () => {
        render(<DatePicker aria-label="Choose a date" open />);
        expect(screen.getByRole('dialog', { name: 'Choose a date' })).toBeInTheDocument();
        await expectNoA11yViolations(document.body, 'DatePicker');
    });

    it('DatePicker range (with aria-label, dual panel open)', async () => {
        render(<DatePicker range aria-label="Choose a date range" open />);
        expect(screen.getByRole('dialog', { name: 'Choose a date range' })).toBeInTheDocument();
        await expectNoA11yViolations(document.body, 'DatePicker range');
    });

    it('TimePicker (with aria-label, panel open)', async () => {
        render(<TimePicker aria-label="Choose a time" open />);
        expect(screen.getByRole('dialog', { name: 'Choose a time' })).toBeInTheDocument();
        await expectNoA11yViolations(document.body, 'TimePicker');
    });

    it('Calendar (with aria-label, month panel and events)', async () => {
        const r = render(
            <Calendar
                aria-label="Schedule"
                defaultValue="2026-08-10"
                panelValue="2026-08"
                events={[
                    { title: 'Standup', start: '2026-08-10' },
                    { title: 'Island trip', start: '2026-08-12', end: '2026-08-18', color: 'amber' },
                ]}
            />
        );
        await expectNoA11yViolations(containerOf(r), 'Calendar');
    });

    it('Form (FormItem + label)', async () => {
        const r = render(
            <Form>
                <FormItem label="User name" name="username">
                    <Input />
                </FormItem>
            </Form>
        );
        await expectNoA11yViolations(containerOf(r), 'Form');
    });

    // -------- containers / overlays (portal -> scan document.body) --------

    it('Modal (open + title)', async () => {
        render(
            <Modal open title="Please confirm" onClose={() => {}}>
                <p>Go on?</p>
            </Modal>
        );
        await expectNoA11yViolations(document.body, 'Modal');
    });

    it('Drawer (open + title)', async () => {
        render(
            <Drawer open title="Side panel" onClose={() => {}}>
                <p>Side panel content</p>
            </Drawer>
        );
        await expectNoA11yViolations(document.body, 'Drawer');
    });

    it('Notification (success)', async () => {
        Notification.success({ message: 'Saved', description: 'Stored in the cloud' });
        await expectNoA11yViolations(document.body, 'Notification');
    });

    // -------- decorative / display --------

    it('Card (with children text)', async () => {
        const r = render(<Card>Card content</Card>);
        await expectNoA11yViolations(containerOf(r), 'Card');
    });

    it('Tag (with children text)', async () => {
        const r = render(<Tag>Tag</Tag>);
        await expectNoA11yViolations(containerOf(r), 'Tag');
    });

    it('Progress (with aria-label)', async () => {
        const r = render(<Progress percent={42} aria-label="Task progress" />);
        await expectNoA11yViolations(containerOf(r), 'Progress');
    });

    it('Loading (full-screen snow with tip)', async () => {
        const r = render(<Loading tip="Working on it" />);
        await expectNoA11yViolations(containerOf(r), 'Loading');
    });

    it('Title (with children text)', async () => {
        const r = render(<Title>Title text</Title>);
        await expectNoA11yViolations(containerOf(r), 'Title');
    });

    it('Divider (decorative only)', async () => {
        const r = render(<Divider />);
        await expectNoA11yViolations(containerOf(r), 'Divider');
    });

    it('Typewriter (with children text)', async () => {
        const r = render(<Typewriter>Welcome to the island</Typewriter>);
        await expectNoA11yViolations(containerOf(r), 'Typewriter');
    });

    it('Footer (decorative only)', async () => {
        const r = render(<Footer />);
        await expectNoA11yViolations(containerOf(r), 'Footer');
    });

    it('Cursor (wraps child elements)', async () => {
        const r = render(
            <Cursor>
                <div>Content</div>
            </Cursor>
        );
        await expectNoA11yViolations(containerOf(r), 'Cursor');
    });

    it('CodeBlock (with code text)', async () => {
        const r = render(<CodeBlock code="const x = 1;" />);
        await expectNoA11yViolations(containerOf(r), 'CodeBlock');
    });

    it('Scrollbar (scrollable area)', async () => {
        const r = render(
            <Scrollbar height={120}>
                <div>Content</div>
            </Scrollbar>
        );
        await expectNoA11yViolations(containerOf(r), 'Scrollbar');
    });

    it('Countdown (with visible countdown)', async () => {
        const r = render(<Countdown value={Date.now() + 60_000} prefix="Ends in" />);
        await expectNoA11yViolations(containerOf(r), 'Countdown');
    });

    it('CountUp (with visible score value and celebration sticker)', async () => {
        const r = render(
            <CountUp
                isCounting
                end={1320}
                duration={0}
                thousandsSeparator=","
                suffix="points"
                celebrate={{ text: 'Perfect!' }}
            />
        );
        await expectNoA11yViolations(containerOf(r), 'CountUp');
    });

    it('Time (with visible clock text)', async () => {
        const r = render(<Time />);
        await expectNoA11yViolations(containerOf(r), 'Time');
    });

    it('Carousel (with visible image captions)', async () => {
        const r = render(
            <Carousel aria-label="Island photos">
                <div>Beach</div>
                <div>Plaza</div>
            </Carousel>
        );
        await expectNoA11yViolations(containerOf(r), 'Carousel');
    });

    it('Table (with dataSource)', async () => {
        const r = render(
            <Table
                columns={[
                    { title: 'Name', dataIndex: 'name' },
                    { title: 'Age', dataIndex: 'age' },
                ]}
                dataSource={[
                    { key: '1', name: 'Ming', age: 18 },
                    { key: '2', name: 'Hong', age: 20 },
                ]}
            />
        );
        await expectNoA11yViolations(containerOf(r), 'Table');
    });

    it('NoData (text and recovery action)', async () => {
        const r = render(<NoData variant="search" description="Change the filters" extra={<Button>Clear the filters</Button>} />);
        await expectNoA11yViolations(containerOf(r), 'NoData');
    });

    it('Image (with alt)', async () => {
        const r = render(<Image src="https://example.com/photo.png" alt="Island view" width={120} height={120} />);
        await expectNoA11yViolations(containerOf(r), 'Image');
    });

    it('Avatar (image avatar with alt)', async () => {
        const r = render(<Avatar src="https://example.com/u.png" alt="Islander" />);
        await expectNoA11yViolations(containerOf(r), 'Avatar');
    });

    it('Badge (wraps avatar and shows number)', async () => {
        const r = render(
            <Badge count={5} aria-label="Unread messages">
                <Avatar src="https://example.com/u.png" alt="Islander" />
            </Badge>
        );
        await expectNoA11yViolations(containerOf(r), 'Badge');
    });

    it('AvatarGroup (image avatar group)', async () => {
        const r = render(
            <AvatarGroup maxCount={3}>
                <Avatar src="https://example.com/a.png" alt="A" />
                <Avatar src="https://example.com/b.png" alt="B" />
                <Avatar>Q</Avatar>
                <Avatar>L</Avatar>
            </AvatarGroup>
        );
        await expectNoA11yViolations(containerOf(r), 'AvatarGroup');
    });

    it('Image (preview overlay)', async () => {
        const user = userEvent.setup();
        const r = render(<Image src="https://example.com/photo.png" alt="Island view" preview />);
        await user.click(r.getByRole('button', { name: /Island view/ }));
        await expectNoA11yViolations(document.body, 'Image preview');
    });

    it('UptimeBar (with tooltip and footer summary)', async () => {
        const user = userEvent.setup();
        const r = render(
            <UptimeBar
                items={[
                    { status: 'operational', label: '03-01', description: '32ms latency · 0% loss' },
                    { status: 'degraded', label: '03-02', description: '180ms latency · 1.2% loss' },
                    { status: 'outage', label: '03-03', description: 'Node timed out' },
                ]}
                startLabel="3 days ago"
                summary="99.4% uptime"
                endLabel="Today"
                aria-label="Status of the Tokyo node"
            />
        );
        await user.hover(r.getAllByRole('button')[0]!);
        await expectNoA11yViolations(containerOf(r), 'UptimeBar');
    });
});
