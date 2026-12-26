import * as React from 'react';
import { createRoot } from 'react-dom/client';
import '@monok-ui/react/styles.css';
import {
  Button,
  Checkbox,
  Combobox,
  DatePicker,
  Dialog,
  DropdownMenu,
  FileUpload,
  Input,
  MonokProvider,
  NumberInput,
  PinInput,
  Popover,
  RadioGroup,
  Select,
  Slider,
  Switch,
  Tabs,
  Textarea,
  Toaster,
  ToggleGroup,
  Tooltip,
  toast,
} from '@monok-ui/react';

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

function useLog(): [string[], (entry: string) => void] {
  const [entries, setEntries] = React.useState<string[]>([]);
  return [entries, (entry) => setEntries((previous) => [...previous, entry])];
}

function Log({ entries }: { entries: string[] }) {
  return <output data-testid="log">{entries.join('|')}</output>;
}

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
};

const params = new URLSearchParams(location.search);
const Scene = scenes[params.get('scene') ?? 'button']!;

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MonokProvider
      design="solid"
      preset={params.get('preset') ?? 'crisp'}
      mode={(params.get('mode') as 'light' | 'dark') ?? 'light'}
      style={{ background: 'var(--mk-solid-canvas)', color: 'var(--mk-solid-fg-primary)' }}
    >
      <section>
        <Scene />
      </section>
      <Toaster />
    </MonokProvider>
  </React.StrictMode>
);
