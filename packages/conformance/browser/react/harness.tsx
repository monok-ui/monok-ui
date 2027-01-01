import * as React from 'react';
import { createRoot } from 'react-dom/client';
import '@monok-style/styles.css';
import { enableGlassMotion } from '@monok-style/motion';
import {
  Accordion,
  ActionSheet,
  Alert,
  AlertDialog,
  Avatar,
  BackButton,
  Badge,
  Breadcrumb,
  Button,
  Card,
  Checkbox,
  Chip,
  ColorWell,
  Combobox,
  CommandPalette,
  ContextMenu,
  DatePicker,
  Dialog,
  DropdownMenu,
  EditMenu,
  EmptyState,
  Fab,
  FileUpload,
  HoverCard,
  Input,
  List,
  ListIndex,
  ListItem,
  Message,
  MessageBar,
  MessageList,
  Theme,
  NavigationBar,
  Notification,
  NumberInput,
  PageControl,
  Pagination,
  PinInput,
  Popover,
  Progress,
  PullToRefresh,
  RadioGroup,
  ReorderList,
  ScrollEdge,
  SearchField,
  Select,
  Separator,
  Sheet,
  Sidebar,
  Skeleton,
  Slider,
  Spinner,
  Stepper,
  SwipeActions,
  Switch,
  TabBar,
  Table,
  Tabs,
  Textarea,
  Tip,
  toast,
  Toaster,
  ToggleGroup,
  Toolbar,
  Tooltip,
  WheelDatePicker,
  WheelPicker,
  type DropdownMenuEntry,
  type SwipeActionsOpen,
  type TableColumn,
} from '@monok-style/react';

const FRUIT = ['Apple', 'Apricot', 'Banana', 'Cherry', 'Durian'].map((label) => ({
  value: label.toLowerCase(),
  label,
  disabled: label === 'Cherry',
}));

const STYLES = [
  { value: 'bold', label: 'Bold' },
  { value: 'italic', label: 'Italic' },
  { value: 'strike', label: 'Strike', disabled: true },
];

const PLANS = [
  { value: 'free', label: 'Free' },
  { value: 'team', label: 'Team', description: 'Up to ten people' },
  { value: 'big', label: 'Company', disabled: true },
];

const COMMANDS = [
  { id: 'new', label: 'New file', group: 'Files', shortcut: 'N' },
  { id: 'open', label: 'Open file', group: 'Files' },
  { id: 'lock', label: 'Lock file', group: 'Files', disabled: true },
  { id: 'dark', label: 'Dark theme', group: 'View', keywords: ['night'] },
  { id: 'zoom', label: 'Zoom to file', group: 'View' },
  ...Array.from({ length: 12 }, (_, index) => ({ id: `recent-${index}`, label: `Recent ${index + 1}`, group: 'Recent' })),
];

const FILE_MENU: DropdownMenuEntry[] = [
  { id: 'rename', label: 'Rename' },
  { id: 'share', label: 'Share', disabled: true },
  { type: 'separator' },
  { id: 'remove', label: 'Remove', destructive: true },
];

const SUBMENU_ITEMS: DropdownMenuEntry[] = [
  { id: 'rename', label: 'Rename' },
  {
    type: 'submenu',
    id: 'share',
    label: 'Share',
    items: [
      { id: 'copy-link', label: 'Copy link' },
      { id: 'email', label: 'Email' },
      {
        type: 'submenu',
        id: 'export',
        label: 'Export',
        items: [
          { id: 'pdf', label: 'PDF' },
          { id: 'csv', label: 'CSV' },
        ],
      },
    ],
  },
  { type: 'submenu', id: 'restricted', label: 'Restricted', disabled: true, items: [{ id: 'nope', label: 'Nope' }] },
  { type: 'separator' },
  { id: 'archive-all', label: 'Archive' },
];

/** Undoes what the test page does to buttons of its own. */
const PLAIN = { background: 'none', color: 'inherit' };

function useLog(): [string[], (entry: string) => void] {
  const [entries, setEntries] = React.useState<string[]>([]);
  return [entries, (entry) => setEntries((previous) => [...previous, entry])];
}

function Log({ entries }: { entries: string[] }) {
  return <output data-testid="log">{entries.join('|')}</output>;
}

const VALID_AVATAR =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="%230062D6"/><text x="32" y="40" font-family="sans-serif" font-size="24" fill="white" text-anchor="middle">GH</text></svg>';
const BROKEN_AVATAR = 'data:image/png;base64,invalid';

const EmptyIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <rect x="3" y="5" width="14" height="11" rx="2" />
    <path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" />
  </svg>
);

const scenes: Record<string, () => React.ReactElement> = {
  button() {
    const [log, add] = useLog();
    const ref = React.useRef<HTMLButtonElement>(null);
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          add('submit');
        }}
      >
        <Button ref={ref} type="submit" aria-label="Send form" onClick={() => add('click')}>
          Send
        </Button>
        <Button variant="surface" onPress={() => new Promise((done) => setTimeout(done, 400))} doneLabel="Saved">
          Save
        </Button>
        <Button variant="ghost" onClick={() => add(ref.current?.tagName ?? 'none')}>
          Read ref
        </Button>
        <Button disabled onPress={() => add('never')}>
          Off
        </Button>
        <Log entries={log} />
      </form>
    );
  },
  input() {
    const [log, add] = useLog();
    const ref = React.useRef<HTMLInputElement>(null);
    const [controlled, setControlled] = React.useState('abc');
    return (
      <div>
        <Input
          ref={ref}
          name="email"
          type="email"
          label="Email"
          description="Work address"
          clearable
          onBlur={() => add('blur')}
          onChange={(event) => add(`change:${event.target.value}`)}
        />
        <Input label="Code" value={controlled} onValueChange={(next) => setControlled(next.toUpperCase())} />
        <Input label="Broken" error="Enter a name" />
        <Button
          onClick={() => {
            if (ref.current) ref.current.value = 'set@by.ref';
          }}
        >
          Set through ref
        </Button>
        <Log entries={log} />
      </div>
    );
  },
  toggles() {
    const [log, add] = useLog();
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          add(new URLSearchParams(new FormData(event.currentTarget) as never).toString());
        }}
      >
        <Checkbox name="terms" required label="Accept terms" description="Needed to continue" />
        <Checkbox label="Everything" defaultChecked="indeterminate" />
        <Switch name="alerts" label="Alerts" defaultChecked />
        <Button type="submit">Submit</Button>
        <Button type="reset">Reset</Button>
        <Log entries={log} />
      </form>
    );
  },
  fields() {
    const [log, add] = useLog();
    const [guests, setGuests] = React.useState<number | null>(2);
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          add(new URLSearchParams(new FormData(event.currentTarget) as never).toString());
        }}
      >
        <Textarea name="note" label="Note" description="For the kitchen" maxLength={60} defaultValue="Hi" />
        <Textarea label="Reply" error="Write something" />
        <RadioGroup name="plan" label="Plan" required items={PLANS} onValueChange={(value) => add(value)} />
        <RadioGroup label="Fixed" items={PLANS} value="free" onValueChange={(value) => add(`fixed:${value}`)} />
        <Slider
          name="volume"
          label="Volume"
          showValue
          step={5}
          defaultValue={40}
          formatValue={(value) => `${value}%`}
          onValueCommit={(value) => add(`commit:${value}`)}
        />
        <NumberInput name="guests" label="Guests" min={1} max={12} value={guests} onValueChange={setGuests} />
        <NumberInput name="price" label="Price" step={0.1} defaultValue={0.1} decimalSeparator="," />
        <Button type="submit">Submit</Button>
        <Button type="reset">Reset</Button>
        <Log entries={log} />
        <output data-testid="guests">{guests}</output>
      </form>
    );
  },
  pickers() {
    const [log, add] = useLog();
    const [align, setAlign] = React.useState(['left']);
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          add(new URLSearchParams(new FormData(event.currentTarget) as never).toString());
        }}
      >
        <PinInput name="code" label="Code" length={4} required onComplete={(value) => add(`done:${value}`)} />
        <ToggleGroup label="Style" multiple items={STYLES} onValueChange={(value) => add(`style:${value.join('+')}`)} />
        <ToggleGroup
          label="Align"
          required
          items={[{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }]}
          value={align}
          onValueChange={setAlign}
        />
        <DatePicker
          name="day"
          label="Day"
          defaultValue="2026-12-24"
          min="2026-12-10"
          max="2027-02-20"
          weekStart={1}
          isDateDisabled={(date) => date === '2026-12-25'}
          onValueChange={(value) => add(`day:${value}`)}
        />
        <DatePicker label="Empty" description="Any day" />
        <FileUpload
          name="files"
          label="Files"
          maxFiles={2}
          maxSize={1000}
          accept={['.txt', 'image/*']}
          onFilesChange={(files) => add(`files:${files.map((file) => file.name).join('+') || 'none'}`)}
        />
        <Button type="submit">Submit</Button>
        <Button type="reset">Reset</Button>
        <Log entries={log} />
      </form>
    );
  },
  select() {
    const [log, add] = useLog();
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          add(new URLSearchParams(new FormData(event.currentTarget) as never).toString());
        }}
      >
        <Select name="fruit" label="Fruit" items={FRUIT} onValueChange={(value) => add(value)} />
        <button type="button">After</button>
        <Button type="submit">Submit</Button>
        <Button type="reset">Reset</Button>
        <Log entries={log} />
        <div data-testid="clip" style={{ height: 60, overflow: 'auto', marginTop: 20 }}>
          <Select aria-label="Clipped" items={FRUIT} />
        </div>
        <div style={{ position: 'absolute', bottom: 8 }}>
          <Select aria-label="At the bottom" items={FRUIT} />
        </div>
      </form>
    );
  },
  combobox() {
    const [log, add] = useLog();
    return (
      <div>
        <Combobox label="Fruit" items={FRUIT} onValueChange={(value) => add(value || 'empty')} />
        <button type="button">After</button>
        <Log entries={log} />
      </div>
    );
  },
  menu() {
    const [log, add] = useLog();
    return (
      <div>
        <DropdownMenu
          trigger={<Button>Actions</Button>}
          onSelect={(item) => add(item.id)}
          items={[
            { type: 'label', label: 'Project' },
            { id: 'edit', label: 'Edit', shortcut: 'E' },
            { id: 'archive', label: 'Archive', disabled: true },
            { type: 'separator' },
            { id: 'delete', label: 'Delete', destructive: true, onSelect: () => add('own') },
          ]}
        />
        <button type="button">After</button>
        <DropdownMenu
          trigger={<Button>More options</Button>}
          onSelect={(item) => add(item.id)}
          items={SUBMENU_ITEMS}
        />
        <Log entries={log} />
      </div>
    );
  },
  alertdialog() {
    const [log, add] = useLog();
    const [fails, setFails] = React.useState(true);
    return (
      <div>
        <AlertDialog
          trigger={<Button>Delete project</Button>}
          title="Delete this project?"
          description="Its files are removed for good."
          confirmLabel="Delete"
          destructive
          onConfirm={() =>
            new Promise<void>((resolve, reject) =>
              setTimeout(() => {
                setFails(false);
                if (fails) reject(new Error('offline'));
                else resolve();
              }, 300)
            )
          }
          onError={(error) => add((error as Error).message)}
          onOpenChange={(open, reason) => add(`${open}:${reason ?? ''}`)}
        />
        <Log entries={log} />
      </div>
    );
  },
  sheet() {
    const [log, add] = useLog();
    return (
      <div style={{ height: 1600 }}>
        {(['start', 'end', 'top', 'bottom'] as const).map((side) => (
          <Sheet
            key={side}
            side={side}
            title={`Filters ${side}`}
            description="Narrow the list."
            trigger={<Button>Open {side}</Button>}
            onOpenChange={(open, reason) => add(`${open}:${reason ?? ''}`)}
            footer={({ close }) => <Button onClick={close}>Apply</Button>}
          >
            <Input label="Name" />
            {side === 'end' ? <div style={{ height: 1200 }}>Long content</div> : null}
          </Sheet>
        ))}
        <Sheet
          side="bottom"
          title="Places"
          detents={[0.4, 0.8]}
          trigger={<Button>Open places</Button>}
          onDetentChange={(index) => add(`detent:${index}`)}
          onOpenChange={(open) => add(`places:${open}`)}
        >
          Nearby
        </Sheet>
        <Dialog size="full" title="Whole screen" trigger={<Button>Open full</Button>} />
        <Log entries={log} />
      </div>
    );
  },
  contextmenu() {
    const [log, add] = useLog();
    return (
      <div>
        <ContextMenu items={FILE_MENU} onSelect={(item) => add(item.id)}>
          <div style={{ width: 400, height: 200, padding: 20, border: '1px solid' }}>
            <a href="#opened" style={{ color: 'inherit' }}>report.pdf</a>
          </div>
        </ContextMenu>
        <ContextMenu items={SUBMENU_ITEMS} label="File options" onSelect={(item) => add(item.id)}>
          <div data-testid="submenu-area" style={{ width: 400, height: 120, marginTop: 16, padding: 20, border: '1px solid' }}>
            <button type="button">folder.zip</button>
          </div>
        </ContextMenu>
        <button type="button">After</button>
        <Log entries={log} />
      </div>
    );
  },
  hovercard() {
    return (
      <div style={{ padding: 40 }}>
        <HoverCard trigger={<a href="#ada" style={{ color: 'inherit' }}>Ada Lovelace</a>} openDelayMs={100} closeDelayMs={150}>
          Wrote the first program. <a href="#more">Read more</a>
        </HoverCard>
        <button type="button">After</button>
      </div>
    );
  },
  command() {
    const [log, add] = useLog();
    return (
      <div>
        <CommandPalette
          items={COMMANDS}
          hotkey="Mod+K"
          trigger={<Button>Find a command</Button>}
          onSelect={(item) => add(item.id)}
        />
        <Input label="Title" />
        <Log entries={log} />
      </div>
    );
  },
  popover() {
    return (
      <div>
        <Popover trigger={<Button>Filters</Button>}>
          {({ close }) => (
            <div>
              <Select label="Fruit" items={FRUIT} />
              <button type="button" onClick={close}>
                Done
              </button>
            </div>
          )}
        </Popover>
        <Popover trigger="Plain text trigger">Text only</Popover>
        <button type="button">After</button>
      </div>
    );
  },
  tooltip() {
    return (
      <div style={{ overflow: 'hidden', height: 40 }}>
        <Tooltip content="Copies the link" openDelayMs={50}>
          <Button>Copy</Button>
        </Tooltip>
      </div>
    );
  },
  dialog() {
    const [log, add] = useLog();
    return (
      <div style={{ height: 1600 }}>
        <Dialog
          trigger={<Button>Invite</Button>}
          title="Invite a teammate"
          description="They get an email."
          onOpenChange={(open, reason) => add(`${open}:${reason ?? ''}`)}
          footer={({ close }) => <Button onClick={close}>Send invite</Button>}
        >
          <Input label="Email" />
          <Select label="Role" items={FRUIT} />
          <Button variant="surface" onClick={() => toast('Link copied', { durationMs: 0 })}>
            Copy link
          </Button>
        </Dialog>
        <Log entries={log} />
      </div>
    );
  },
  locked() {
    const [log, add] = useLog();
    return (
      <div>
        <Dialog open title="Unsaved changes" onOpenChange={(_open, reason) => add(reason ?? '')}>
          <Input label="Name" />
        </Dialog>
        <Log entries={log} />
      </div>
    );
  },
  tabs() {
    return (
      <div>
        <Tabs
          label="Account"
          items={[
            { value: 'one', label: 'One', content: 'First panel' },
            { value: 'two', label: 'Two', content: 'Second panel', disabled: true },
            { value: 'three', label: 'Three', content: 'Third panel' },
          ]}
        />
        <Tabs
          label="Manual"
          activationMode="manual"
          items={[
            { value: 'a', label: 'A', content: 'Panel A' },
            { value: 'b', label: 'B', content: 'Panel B' },
          ]}
        />
      </div>
    );
  },
  toast() {
    const [log, add] = useLog();
    return (
      <div>
        <Button onClick={() => toast.success('Saved', { durationMs: 600 })}>Short</Button>
        <Button onClick={() => toast('Archived', { durationMs: 0, action: { label: 'Undo', onClick: () => add('undo') } })}>
          With action
        </Button>
        <Button
          onClick={() => {
            toast
              .promise(new Promise((_, fail) => setTimeout(() => fail(new Error('no')), 200)), {
                loading: 'Uploading',
                success: 'Uploaded',
                error: 'Upload failed',
              })
              .catch(() => add('rejected'));
          }}
        >
          Promise
        </Button>
        <Log entries={log} />
      </div>
    );
  },
  display() {
    const [log, add] = useLog();
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 640, padding: 24 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <Badge tone="neutral">Neutral</Badge>
          <Badge tone="accent">Accent</Badge>
          <Badge tone="success">Success</Badge>
          <Badge tone="warning">Warning</Badge>
          <Badge tone="danger">Danger</Badge>
        </div>

        <Card
          title="Release notes"
          description="Version 0.2 highlights"
          headingLevel={2}
          actions={<Button variant="surface" size="sm" onClick={() => add('edit')}>Edit</Button>}
          footer={<Button size="sm" onClick={() => add('publish')}>Publish</Button>}
        >
          <p style={{ margin: 0 }}>Display components share one DOM contract across React, Vue, and Angular.</p>
        </Card>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Avatar name="Ada Lovelace" size="sm" />
          <Avatar name="Grace Hopper" src={VALID_AVATAR} size="md" />
          <Avatar name="Alan Turing" src={BROKEN_AVATAR} size="lg" />
          <Spinner />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Alert tone="info" title="Heads up">Sync runs automatically every hour.</Alert>
          <Alert tone="success" title="Saved">All changes are published.</Alert>
          <Alert tone="warning" title="Check settings">Two webhooks need attention.</Alert>
          <Alert
            tone="danger"
            title="Payment failed"
            closable
            action={<Button variant="surface" size="sm" onClick={() => add('retry')}>Retry</Button>}
            onClose={() => add('closed')}
          >
            Update your billing details to continue.
          </Alert>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Progress label="Upload" value={64} valueText="64%" />
          <Progress label="Syncing" />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Skeleton shape="circle" />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Skeleton shape="text" lines={3} />
          </div>
          <Skeleton shape="rect" width={120} height={44} />
        </div>

        <EmptyState
          icon={<EmptyIcon />}
          title="No projects"
          description="Create one to get started."
          headingLevel={3}
          action={<Button size="sm" onClick={() => add('create')}>New project</Button>}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Separator />
          <Separator label="Or" />
          <Separator decorative={false} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, blockSize: 20 }}>
            <span>Start</span>
            <Separator orientation="vertical" decorative={false} />
            <span>End</span>
          </div>
        </div>

        <Log entries={log} />
      </div>
    );
  },
  navigation() {
    const [log, add] = useLog();
    const [openMulti, setOpenMulti] = React.useState<string[]>(['m1']);
    const [page, setPage] = React.useState(3);
    const breadcrumbItems = [
      { label: 'Home', href: '#home', onClick: () => add('home') },
      { label: 'Docs', href: '#docs' },
      { label: 'Components', href: '#components' },
      { label: 'Navigation', href: '#navigation' },
      { label: 'Breadcrumb' },
    ];
    const steps = [
      { id: 'account', label: 'Account', description: 'Basic details' },
      { id: 'billing', label: 'Billing', description: 'Payment method' },
      { id: 'review', label: 'Review', description: 'Confirm order' },
    ];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 640, padding: 16 }}>
        <Accordion
          id="faq"
          headingLevel={2}
          defaultValue={['one']}
          onValueChange={(next) => add(`acc:${next.join('+')}`)}
          items={[
            { value: 'one', title: 'Shipping', content: 'Orders ship within two days.' },
            { value: 'two', title: 'Unavailable', content: 'Hidden disabled section.', disabled: true },
            { value: 'three', title: 'Returns', content: 'Returns are free for 30 days.' },
          ]}
        />

        <Accordion
          multiple
          value={openMulti}
          onValueChange={(next) => {
            setOpenMulti(next);
            add(`multi:${next.join('+')}`);
          }}
          items={[
            { value: 'm1', title: 'First multi', content: 'First open content.' },
            { value: 'm2', title: 'Second multi', content: <a href="#more" style={{ color: 'inherit' }}>Read more</a> },
          ]}
        />

        <Breadcrumb
          items={breadcrumbItems}
          maxItems={3}
          renderLink={(item, props) => (
            <a {...props} data-custom-link="true">
              {item.label}
            </a>
          )}
        />

        <Pagination
          totalItems={120}
          pageSize={10}
          defaultPage={2}
          onPageChange={(next) => add(`page:${next}`)}
        />

        <Pagination
          aria-label="Linked pagination"
          totalItems={50}
          pageSize={10}
          page={page}
          onPageChange={(next) => {
            setPage(next);
            add(`linked:${next}`);
          }}
          getHref={(num) => `#page-${num}`}
        />

        <Stepper
          steps={steps}
          current={1}
          onStepClick={(index, step) => add(`step:${index}:${step.id}`)}
        />

        <Stepper
          aria-label="Vertical progress"
          orientation="vertical"
          steps={steps}
          current={2}
        />

        <Log entries={log} />
      </div>
    );
  },
  table() {
    interface ItemRow {
      id: string;
      name: string;
      qty: number;
      status: string;
    }
    const [log, add] = useLog();
    const [selected, setSelected] = React.useState<string[]>(['r1']);
    const items: ItemRow[] = [
      { id: 'r1', name: 'Notebook', qty: 100, status: 'In stock' },
      { id: 'r2', name: 'Pencil', qty: 12, status: 'Low' },
      { id: 'r3', name: 'Eraser', qty: 5, status: 'In stock' },
    ];
    const columns: TableColumn<ItemRow>[] = [
      { id: 'name', header: 'Item', accessor: (r) => r.name, sortable: true },
      { id: 'qty', header: 'Quantity', accessor: (r) => r.qty, sortable: true, align: 'end' },
      { id: 'status', header: 'Status', accessor: (r) => r.status },
    ];
    const wideRows = Array.from({ length: 8 }, (_, idx) => ({
      id: `m-${idx}`,
      service: `Service ${idx + 1}`,
      region: 'us-east-1',
      requests: (idx + 1) * 1250,
      latency: `${20 + idx * 5} ms`,
      uptime: '99.98%',
    }));
    const wideColumns: TableColumn<(typeof wideRows)[number]>[] = [
      { id: 'service', header: 'Service', accessor: (r) => r.service },
      { id: 'region', header: 'Region', accessor: (r) => r.region },
      { id: 'requests', header: 'Requests', accessor: (r) => r.requests, align: 'end' },
      { id: 'latency', header: 'Latency', accessor: (r) => r.latency, align: 'end' },
      { id: 'uptime', header: 'Uptime', accessor: (r) => r.uptime, align: 'end' },
    ];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 640, padding: 16 }}>
        <Table
          caption="Inventory"
          columns={columns}
          rows={items}
          rowKey={(r) => r.id}
          selectedKeys={selected}
          onSelectionChange={(keys) => {
            setSelected(keys);
            add(`sel:${keys.join(',')}`);
          }}
          onSortChange={(next) => add(`sort:${next.columnId ?? 'none'}:${next.direction ?? 'none'}`)}
        />

        <Table
          caption="Metrics"
          columns={wideColumns}
          rows={wideRows}
          rowKey={(r) => r.id}
          style={{ maxInlineSize: 320, maxBlockSize: 180 }}
          onSelectionChange={(keys) => add(`metrics:${keys.length}`)}
        />

        <Table
          caption="Empty inventory"
          columns={columns}
          rows={[]}
          rowKey={(r) => r.id}
          empty="Nothing in stock"
        />

        <Table
          caption="Loading inventory"
          columns={columns}
          rows={[]}
          rowKey={(r) => r.id}
          loading
        />

        <Table
          id="by-position"
          aria-label="By position"
          columns={columns}
          rows={items}
          rowKey={(_, index) => String(index)}
          defaultSelectedKeys={['0']}
        />

        <Log entries={log} />
      </div>
    );
  },
  bars() {
    const [log, add] = useLog();
    const [tab, setTab] = React.useState('home');
    const [query, setQuery] = React.useState('');
    return (
      <div data-testid="scroller" style={{ blockSize: 460, inlineSize: 390, maxInlineSize: '100%', overflow: 'auto', margin: 'auto' }}>
        <NavigationBar
          title="Library"
          subtitle="12 albums"
          largeTitle
          headingLevel={2}
          leading={<BackButton label="Home" onClick={() => add('back')} />}
          trailing={<button style={PLAIN} onClick={() => add('add')}>Add</button>}
          below={<SearchField cancelable value={query} onValueChange={setQuery} onSubmit={(text) => add(`find:${text}`)} onCancel={() => add('cancel')} />}
        />
        <List header="Recent" footer="From the last month">
          <ListItem title="Wi-Fi" icon={<EmptyIcon />} value="Office" onPress={() => add('wifi')} chevron />
          <ListItem title="Airplane mode" icon={<EmptyIcon />} action={<Switch aria-label="Airplane mode" />} />
          <ListItem title="Manual" description="Opens in the browser" href="#manual" />
          <ListItem title="Off" disabled onPress={() => add('never')} />
          <ListItem title="Reset" destructive onPress={() => add('reset')} />
        </List>
        {Array.from({ length: 8 }, (_, index) => (
          <p key={index}>Row {index + 1}</p>
        ))}
        <div style={{ position: 'sticky', insetBlockEnd: 12, zIndex: 20, display: 'grid', gap: 12 }}>
          <Toolbar
            aria-label="Editing"
            items={[
              [
                { id: 'undo', label: 'Undo', icon: <EmptyIcon /> },
                { id: 'redo', label: 'Redo', icon: <EmptyIcon />, disabled: true },
                { id: 'bold', label: 'Bold', icon: <EmptyIcon />, pressed: true },
              ],
              'spacer',
              [{ id: 'done', label: 'Done' }],
            ]}
            onSelect={add}
          />
          <TabBar
            aria-label="Main"
            value={tab}
            onValueChange={(next) => {
              setTab(next);
              add(next);
            }}
            onReselect={(value) => add(`again:${value}`)}
            items={[
              { value: 'home', label: 'Home', icon: <EmptyIcon /> },
              { value: 'new', label: 'New', icon: <EmptyIcon />, badge: 3 },
              { value: 'radio', label: 'Radio', icon: <EmptyIcon /> },
              { value: 'off', label: 'Off', icon: <EmptyIcon />, disabled: true },
            ]}
            action={
              <button aria-label="Search all" style={PLAIN} onClick={() => add('search')}>
                <EmptyIcon />
              </button>
            }
          />
        </div>
        <ScrollEdge side="bottom" size={90} />
        <Log entries={log} />
      </div>
    );
  },
  tabbars() {
    const [log, add] = useLog();
    const variants = ['line', 'pill', 'swap', 'expand', 'curve', 'notch', 'bump'] as const;
    const items = [
      { value: 'home', label: 'Home', icon: <EmptyIcon /> },
      { value: 'search', label: 'Search', icon: <EmptyIcon />, activeIcon: <EmptyIcon /> },
      { value: 'inbox', label: 'Inbox', icon: <EmptyIcon />, badge: 120, badgeLabel: '120 unread' },
      { value: 'me', label: 'Profile', icon: <EmptyIcon />, badge: true, badgeLabel: 'Updated' },
    ];
    return (
      <div style={{ display: 'grid', gap: 20 }}>
        {variants.map((variant) => (
          <TabBar
            key={variant}
            aria-label={variant}
            variant={variant}
            floating={params.has('floating')}
            items={items}
            defaultValue={params.get('at') ?? undefined}
            onValueChange={(next) => add(`${variant}:${next}`)}
            onReselect={(next) => add(`again:${next}`)}
            action={variant === 'notch' || variant === 'bump' || params.has('beside') ? <EmptyIcon /> : undefined}
            actionLabel="Create"
            onAction={() => add(`${variant}:create`)}
          />
        ))}
        <Log entries={log} />
        {params.has('fixed') ? (
          <>
            <div style={{ height: 1400 }} />
            <TabBar aria-label="fixed" variant="notch" fixed minimizeOnScroll floating={params.has('floating')} items={items} action={<EmptyIcon />} actionLabel="Add" />
          </>
        ) : null}
      </div>
    );
  },
  sidebar() {
    const [log, add] = useLog();
    const [open, setOpen] = React.useState(true);
    return (
      <Sidebar
        label="Sections"
        style={{ '--mk-sidebar-height': '480px' } as React.CSSProperties}
        open={open}
        onOpenChange={setOpen}
        defaultValue="all"
        onValueChange={add}
        header={<SearchField aria-label="Find a section" />}
        footer={<Button variant="ghost">Settings</Button>}
        groups={[
          { items: [{ value: 'all', label: 'All notes', badge: 24, icon: <EmptyIcon /> }, { value: 'shared', label: 'Shared', icon: <EmptyIcon /> }] },
          { label: 'Folders', collapsible: true, items: [{ value: 'work', label: 'Work' }, { value: 'old', label: 'Old', disabled: true }, { value: 'home', label: 'Home' }] },
          { label: 'Tags', collapsible: true, defaultCollapsed: true, items: [{ value: 'red', label: 'Red' }] },
        ]}
      >
        <div style={{ padding: 16 }}>
          <Button variant="surface" onClick={() => setOpen(!open)}>
            Toggle sidebar
          </Button>
          <Log entries={log} />
        </div>
      </Sidebar>
    );
  },
  actions() {
    const [log, add] = useLog();
    const [designSelected, setDesignSelected] = React.useState(true);
    const [filterSelected, setFilterSelected] = React.useState(false);
    const [row2Open, setRow2Open] = React.useState<SwipeActionsOpen>(null);
    const dotIcon = (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <circle cx="8" cy="8" r="5" />
      </svg>
    );
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 480, padding: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <Chip>Static</Chip>
          <Chip
            selected={designSelected}
            onSelectedChange={(next) => {
              setDesignSelected(next);
              add(`design:${next}`);
            }}
          >
            Design
          </Chip>
          <Chip
            icon={dotIcon}
            selected={filterSelected}
            onSelectedChange={(next) => {
              setFilterSelected(next);
              add(`filter:${next}`);
            }}
            onRemove={() => add('remove:Filter')}
          >
            Filter
          </Chip>
          <Chip onRemove={() => add('remove:Removable')}>Removable</Chip>
          <Chip disabled onSelectedChange={() => add('never')} onRemove={() => add('never')}>
            Disabled
          </Chip>
        </div>

        <div role="list" style={{ display: 'flex', flexDirection: 'column', borderRadius: 16, overflow: 'hidden' }}>
          <div role="listitem">
            <SwipeActions
              data-testid="swipe-row-1"
              leading={[{ id: 'pin', label: 'Pin', onAction: () => add('action:pin') }]}
              trailing={[
                { id: 'archive', label: 'Archive', onAction: () => add('action:archive') },
                { id: 'delete', label: 'Delete', destructive: true, onAction: () => add('action:delete') },
              ]}
              onOpenChange={(next) => add(`row1:${next ?? 'closed'}`)}
            >
              <div style={{ padding: '18px 16px' }}>First swipe row</div>
            </SwipeActions>
          </div>
          <div role="listitem">
            <SwipeActions
              data-testid="swipe-row-2"
              open={row2Open}
              leading={[{ id: 'read', label: 'Read', onAction: () => add('action:read') }]}
              trailing={[{ id: 'mute', label: 'Mute', onAction: () => add('action:mute') }]}
              onOpenChange={(next) => {
                setRow2Open(next);
                add(`row2:${next ?? 'closed'}`);
              }}
            >
              <div style={{ padding: '18px 16px' }}>Second swipe row</div>
            </SwipeActions>
          </div>
        </div>

        <ActionSheet
          trigger={<Button>Open choices</Button>}
          title="Photo options"
          description="Choose what to do with this photo."
          items={[
            { id: 'share', label: 'Share' },
            { id: 'disabled', label: 'Unavailable', disabled: true },
            { id: 'delete', label: 'Delete photo', destructive: true },
          ]}
          onSelect={(id) => add(`sheet:${id}`)}
          onOpenChange={(open, reason) => add(`sheetOpen:${open}:${reason ?? ''}`)}
        />

        <Log entries={log} />
      </div>
    );
  },
  feedback() {
    const [log, add] = useLog();
    const [galleryPage, setGalleryPage] = React.useState(5);
    const [refreshCount, setRefreshCount] = React.useState(0);
    const [bannerOpen, setBannerOpen] = React.useState(false);
    const [timedOpen, setTimedOpen] = React.useState(false);
    const msgIcon = (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    );
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 480, padding: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12 }}>
          <PageControl
            aria-label="Onboarding pages"
            count={5}
            defaultPage={1}
            onPageChange={(next) => add(`pc:${next}`)}
          />
          <PageControl
            aria-label="Gallery pages"
            count={12}
            page={galleryPage}
            onPageChange={(next) => {
              setGalleryPage(next);
              add(`gallery:${next}`);
            }}
          />
        </div>

        <PullToRefresh
          data-testid="ptr-area"
          style={{ height: 200, borderRadius: 16, border: '1px solid rgba(128,128,128,0.25)' }}
          onRefresh={async () => {
            await new Promise((resolve) => setTimeout(resolve, 250));
            setRefreshCount((n) => {
              add(`refresh:${n + 1}`);
              return n + 1;
            });
          }}
        >
          <div style={{ height: 360, padding: 16 }}>
            <p style={{ margin: 0 }}>Pull down to refresh ({refreshCount})</p>
          </div>
        </PullToRefresh>

        <div style={{ display: 'flex', gap: 8 }}>
          <Button onClick={() => setBannerOpen(true)}>Show banner</Button>
          <Button variant="surface" onClick={() => setTimedOpen(true)}>Show timed</Button>
        </div>

        <Notification
          open={bannerOpen}
          onOpenChange={setBannerOpen}
          icon={msgIcon}
          title="New message"
          description="Dinner at 7?"
          time="Now"
          durationMs={0}
          onPress={() => add('notif:press')}
        />

        <Notification
          open={timedOpen}
          onOpenChange={setTimedOpen}
          title="Timed update"
          description="Closes automatically."
          durationMs={1200}
        />

        <Log entries={log} />
      </div>
    );
  },
  wheel() {
    const [log, add] = useLog();
    const [controlled, setControlled] = React.useState({ n: '2' });
    const columns = React.useMemo(
      () => [
        {
          id: 'amount',
          label: 'Amount',
          suffix: 'kg',
          items: Array.from({ length: 10 }, (_, idx) => {
            const v = String(idx + 1);
            return { value: v, label: v, disabled: v === '3' };
          }),
        },
        {
          id: 'fruit',
          label: 'Fruit',
          items: [
            { value: 'apple', label: 'Apple' },
            { value: 'apricot', label: 'Apricot' },
            { value: 'banana', label: 'Banana' },
            { value: 'cherry', label: 'Cherry', disabled: true },
            { value: 'date', label: 'Date' },
            { value: 'elderberry', label: 'Elderberry' },
          ],
        },
      ],
      []
    );
    const numCols = React.useMemo(
      () => [
        {
          id: 'n',
          label: 'Level',
          items: Array.from({ length: 10 }, (_, idx) => ({ value: String(idx + 1), label: String(idx + 1) })),
        },
      ],
      []
    );
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 420, padding: 16 }}>
        <WheelPicker
          aria-label="Grocery wheel"
          columns={columns}
          defaultValue={{ amount: '1', fruit: 'apple' }}
          onValueChange={(next) => add(`w:${next.amount}-${next.fruit}`)}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <WheelPicker
            aria-label="Controlled wheel"
            columns={numCols}
            value={controlled}
            onValueChange={(next) => {
              setControlled({ n: next.n ?? '1' });
              add(`cw:${next.n}`);
            }}
          />
          <Button variant="surface" onClick={() => setControlled({ n: '8' })}>Set to 8</Button>
        </div>
        <WheelDatePicker
          aria-label="Event date"
          mode="date"
          locale="en-US"
          defaultValue="2026-01-31"
          min="2026-01-01"
          max="2026-12-31"
          onValueChange={(next) => add(`d:${next}`)}
        />
        <WheelDatePicker
          aria-label="Event time 24h"
          mode="time"
          locale="de-DE"
          minuteStep={15}
          defaultValue="14:30"
          onValueChange={(next) => add(`t:${next}`)}
        />
        <WheelDatePicker
          aria-label="Event time 12h"
          mode="time"
          locale="en-US"
          minuteStep={15}
          defaultValue="14:30"
          onValueChange={(next) => add(`t12:${next}`)}
        />
        <Log entries={log} />
      </div>
    );
  },
  chat() {
    const [log, add] = useLog();
    const [typing, setTyping] = React.useState(false);
    const [draft, setDraft] = React.useState('');
    const [extra, setExtra] = React.useState<string[]>([]);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 420, padding: 16 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            variant="surface"
            size="sm"
            onClick={() => setExtra((prev) => [...prev, `Extra message ${prev.length + 1}`])}
          >
            Add message
          </Button>
          <Button variant="surface" size="sm" onClick={() => setTyping((prev) => !prev)}>
            Toggle typing
          </Button>
        </div>
        <MessageList aria-label="Team chat" typing={typing} style={{ height: 220, border: '1px solid var(--mk-glass-hairline, var(--mk-solid-border))', borderRadius: 18 }}>
          <Message from="other" author="Ada" avatar="A">Hello there</Message>
          <Message from="other" author="Ada" avatar="A" time="09:40">Want to review the notes?</Message>
          <Message from="me">Yes, sending them now.</Message>
          <Message from="me" time="09:41" status="Read">Just pushed the update.</Message>
          {Array.from({ length: 6 }, (_, idx) => (
            <Message key={`seed-${idx}`} from={idx % 2 === 0 ? 'other' : 'me'} author={idx % 2 === 0 ? 'Ada' : undefined}>
              Message line {idx + 1}
            </Message>
          ))}
          {extra.map((text, idx) => (
            <Message key={`extra-${idx}`} from="other" author="Ada">{text}</Message>
          ))}
        </MessageList>
        <MessageBar
          placeholder="Write a message"
          leading={<Button variant="ghost" size="sm" aria-label="Attach">+</Button>}
          onSend={(text) => add(`send:${text}`)}
        />
        <MessageBar
          placeholder="Controlled message"
          value={draft}
          onValueChange={setDraft}
          onSend={(text) => {
            add(`csend:${text}`);
            setDraft('');
          }}
        />
        <Log entries={log} />
      </div>
    );
  },
  lists() {
    const [log, add] = useLog();
    const [controlledColor, setControlledColor] = React.useState('#34C759');
    const items = React.useMemo(
      () => [
        { id: 'alpha', label: 'Alpha', description: 'First item' },
        { id: 'beta', label: 'Beta', description: 'Second item' },
        { id: 'gamma', label: 'Gamma', description: 'Third item' },
        { id: 'delta', label: 'Delta', description: 'Fourth item' },
      ],
      []
    );
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 420, padding: 16 }}>
        <ReorderList
          aria-label="Priority tasks"
          items={items}
          onReorder={(ids) => add(`order:${ids.join(',')}`)}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <ColorWell
            label="Accent color"
            defaultValue="#007AFF"
            onValueChange={(hex) => add(`col:${hex}`)}
          />
          <ColorWell
            label="Border color"
            value={controlledColor}
            onValueChange={(hex) => {
              setControlledColor(hex);
              add(`ccol:${hex}`);
            }}
          />
          <Button variant="surface" size="sm" onClick={() => setControlledColor('#FF3B30')}>
            Set red
          </Button>
          <ColorWell label="Locked color" defaultValue="#8E8E93" disabled />
        </div>
        <Log entries={log} />
      </div>
    );
  },
  extras() {
    const [log, add] = useLog();
    const [fabOpen, setFabOpen] = React.useState(false);
    const [tipOpen, setTipOpen] = React.useState(false);
    const [activeLetter, setActiveLetter] = React.useState('A');
    const letters = React.useMemo(
      () => Array.from({ length: 26 }, (_, i) => {
        const ch = String.fromCharCode(65 + i);
        return { id: ch, label: ch };
      }),
      []
    );
    const dotIcon = (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <circle cx="10" cy="10" r="6" />
      </svg>
    );
    const tipIcon = (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="16" cy="16" r="12" />
        <path d="M16 14v8M16 10h.01" />
      </svg>
    );
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 480, padding: 16, paddingBottom: 110 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
          <Fab label="Compose" onPress={() => add('fab:compose')} />
          <Fab label="New note" extended onPress={() => add('fab:extended')} />
          <Fab
            label="Quick actions"
            open={fabOpen}
            onOpenChange={(next) => {
              setFabOpen(next);
              add(`fabOpen:${next}`);
            }}
            position="bottom-end"
            items={[
              { id: 'photo', label: 'Photo', icon: dotIcon, onSelect: () => add('fab:photo') },
              { id: 'note', label: 'Note', icon: dotIcon, onSelect: () => add('fab:note') },
              { id: 'file', label: 'File', icon: dotIcon, onSelect: () => add('fab:file') },
            ]}
          />
          <Button variant="surface" onClick={() => setFabOpen((v) => !v)}>Toggle FAB</Button>
          <Button variant="surface" onClick={() => add('page:clicked')}>Page button</Button>
        </div>

        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <Tip
            open={tipOpen}
            onOpenChange={(next) => {
              setTipOpen(next);
              add(`tipOpen:${next}`);
            }}
            side="bottom"
            icon={tipIcon}
            title="Floating tip"
            description="Points at the button above without blocking the page."
            actions={[{ id: 'got-it', label: 'Got it', onSelect: () => { setTipOpen(false); add('tip:got-it'); } }]}
            target={<Button variant="surface">Show tip</Button>}
          />
        </div>

        <Tip
          inline
          icon={tipIcon}
          title="Sync enabled"
          description="Your notes stay up to date across every device."
          actions={[
            { id: 'settings', label: 'Settings', onSelect: () => add('tip:settings') },
            { id: 'done', label: 'Done', onSelect: () => add('tip:done') },
          ]}
        />

        <div data-testid="edit-scroller" tabIndex={0} role="region" aria-label="Document" style={{ maxHeight: 160, overflow: 'auto', padding: 12, borderRadius: 16, border: '1px solid rgba(128,128,128,0.25)' }}>
          <EditMenu
            items={[
              { id: 'cut', label: 'Cut', onSelect: () => add('edit:cut') },
              { id: 'copy', label: 'Copy', onSelect: () => add('edit:copy') },
              { id: 'paste', label: 'Paste', onSelect: () => add('edit:paste') },
              { id: 'highlight', label: 'Highlight', onSelect: () => add('edit:highlight') },
              { id: 'translate', label: 'Translate', onSelect: () => add('edit:translate') },
              { id: 'delete', label: 'Delete', destructive: true, onSelect: () => add('edit:delete') },
            ]}
          >
            <p data-testid="selectable-text" style={{ margin: '64px 0', lineHeight: 1.6 }}>
              Select part of this sentence to show the edit menu bar above the text.
            </p>
            <p style={{ margin: '0 0 120px' }}>Extra scrollable content below.</p>
          </EditMenu>
        </div>

        <div style={{ display: 'flex', gap: 32, alignItems: 'flex-start', paddingInlineStart: 48 }}>
          <div>
            <p style={{ margin: '0 0 8px' }}>Selected: <strong data-testid="index-value">{activeLetter}</strong></p>
            <div style={{ display: 'flex', gap: 40, alignItems: 'flex-start' }}>
              <ListIndex
                aria-label="Contacts index"
                items={letters}
                activeId={activeLetter}
                onSelect={(id) => {
                  setActiveLetter(id);
                  add(`idx:${id}`);
                }}
                style={{ height: 380 }}
              />
              <ListIndex
                aria-label="Compact index"
                items={letters}
                onSelect={(id) => add(`cidx:${id}`)}
                style={{ height: 200 }}
              />
            </div>
          </div>
        </div>

        <Log entries={log} />
      </div>
    );
  },
};

const params = new URLSearchParams(location.search);
const Scene = scenes[params.get('scene') ?? 'button']!;
const design = params.get('design') ?? 'solid';
if (design === 'glass') enableGlassMotion();
const dir = params.get('dir') === 'rtl' ? 'rtl' : undefined;
if (dir) document.documentElement.dir = dir;

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Theme preset={params.get('preset') ?? undefined} mode={(params.get('mode') as 'light' | 'dark') ?? 'light'}>
      <div
        className={`mk-${design}`}
        data-mode={(params.get('mode') as 'light' | 'dark') ?? 'light'}
        data-preset={params.get('preset') ?? undefined}
        style={{ background: `var(--mk-${design}-canvas)`, color: `var(--mk-${design}-fg-primary)` }}
      >
      <section>
        <Scene />
      </section>
      <Toaster />
    </div>
    </Theme>
  </React.StrictMode>
);
