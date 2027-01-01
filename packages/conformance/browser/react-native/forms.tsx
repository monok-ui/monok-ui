import * as React from 'react';
import { Text, View } from 'react-native-web';
import {
  Accordion,
  Alert,
  AlertDialog,
  Avatar,
  Breadcrumb,
  Button,
  CommandPalette,
  ContextMenu,
  DatePicker,
  EmptyState,
  FileUpload,
  NumberInput,
  Pagination,
  PinInput,
  Progress,
  RadioGroup,
  SegmentedControl,
  Separator,
  Skeleton,
  Slider,
  Spinner,
  Stepper,
  Table,
  Tag,
  Textarea,
  ToggleGroup,
} from '@monok-style/react-native';
import { Log, useLog } from './shared';

const TABLE_ROWS = [
  { id: 'r1', name: 'Button', group: 'Actions', status: 'Ready', count: 12 },
  { id: 'r2', name: 'Accordion', group: 'Data', status: 'Ready', count: 6 },
  { id: 'r3', name: 'Calendar', group: 'Forms', status: 'Beta', count: 24 },
];

export const formScenes: Record<string, () => React.ReactElement> = {
  'forms-text'() {
    const [log, add] = useLog();
    return (
      <View style={{ gap: 16 }}>
        <Textarea
          label="Notes"
          placeholder="Write something"
          maxLength={40}
          onValueChange={(value) => add(`text:${value}`)}
        />
        <NumberInput
          label="Quantity"
          defaultValue={2}
          min={0}
          max={5}
          onValueChange={(value) => add(`num:${value}`)}
        />
        <PinInput
          label="Code"
          length={4}
          onComplete={(value) => add(`pin:${value}`)}
        />
        <Log>{log}</Log>
      </View>
    );
  },
  'forms-choice'() {
    const [log, add] = useLog();
    return (
      <View style={{ gap: 16 }}>
        <RadioGroup
          label="Plan"
          defaultValue="free"
          items={[
            { value: 'free', label: 'Free', description: 'Personal projects' },
            { value: 'pro', label: 'Pro', description: 'Team workspaces' },
            { value: 'max', label: 'Enterprise', disabled: true },
          ]}
          onValueChange={(value) => add(`radio:${value}`)}
        />
        <ToggleGroup
          label="Formatting"
          multiple
          defaultValue={['bold']}
          items={[
            { value: 'bold', label: 'B', 'aria-label': 'Bold' },
            { value: 'italic', label: 'I', 'aria-label': 'Italic' },
            { value: 'under', label: 'U', 'aria-label': 'Underline' },
          ]}
          onValueChange={(value) => add(`toggle:${value.join(',')}`)}
        />
        <SegmentedControl
          aria-label="View mode"
          defaultValue="list"
          items={[
            { value: 'list', label: 'List' },
            { value: 'grid', label: 'Grid' },
            { value: 'map', label: 'Map' },
          ]}
          onValueChange={(value) => add(`seg:${value}`)}
        />
        <Log>{log}</Log>
      </View>
    );
  },
  'forms-slider'() {
    const [log, add] = useLog();
    return (
      <View style={{ gap: 16 }}>
        <Slider
          label="Volume"
          defaultValue={30}
          min={0}
          max={100}
          step={10}
          showValue
          formatValue={(v) => `${v}%`}
          onValueCommit={(value) => add(`commit:${value}`)}
        />
        <Log>{log}</Log>
      </View>
    );
  },
  'forms-date'() {
    const [log, add] = useLog();
    return (
      <View style={{ gap: 16 }}>
        <DatePicker
          label="Start date"
          defaultValue="2026-12-10"
          onValueChange={(value) => add(`date:${value ?? 'none'}`)}
        />
        <Log>{log}</Log>
      </View>
    );
  },
  'forms-upload'() {
    const [log, add] = useLog();
    return (
      <View style={{ gap: 16 }}>
        <FileUpload
          label="Attachments"
          maxFiles={2}
          accept={['.pdf', 'image/*']}
          onPick={() => [
            { id: 'f1', name: 'report.pdf', size: 24576, type: 'application/pdf', progress: 65 },
          ]}
          onFilesChange={(files) => add(`files:${files.map((f) => f.name).join(',') || 'empty'}`)}
        />
        <Log>{log}</Log>
      </View>
    );
  },
  display() {
    const [log, add] = useLog();
    return (
      <View style={{ gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Avatar name="Alice Smith" size="sm" />
          <Avatar name="Bob Lee" size="md" />
          <Avatar name="Carol Ng" size="lg" />
          <Spinner label="Loading data" size="sm" />
        </View>
        <Alert tone="info" title="Heads up">
          Sync completes in the background.
        </Alert>
        <Alert tone="warning" title="Storage low" closable onClose={() => add('alert-closed')}>
          Free up space before uploading more files.
        </Alert>
        <Separator label="OR" />
        <Progress label="Upload" value={64} />
        <Skeleton shape="text" lines={2} />
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <Tag label="MIT" />
          <Tag label="React Native" removable onRemove={() => add('tag-removed')} />
        </View>
        <EmptyState
          title="No drafts yet"
          description="Create a draft to see it listed here."
          action={<Button onPress={() => add('empty-action')}>New draft</Button>}
        />
        <Log>{log}</Log>
      </View>
    );
  },
  commands() {
    const [log, add] = useLog();
    return (
      <View style={{ gap: 16 }}>
        <AlertDialog
          trigger={<Button variant="danger">Delete project</Button>}
          title="Delete this project?"
          description="This action cannot be undone."
          confirmLabel="Delete"
          cancelLabel="Keep"
          destructive
          onConfirm={() => add('confirmed')}
        />
        <ContextMenu
          label="Item actions"
          onSelect={(item) => add(`ctx:${item.id}`)}
          items={[
            { type: 'label', label: 'File' },
            { id: 'rename', label: 'Rename' },
            { id: 'duplicate', label: 'Duplicate' },
            { type: 'separator' },
            { id: 'remove', label: 'Remove', destructive: true },
          ]}
        >
          <View
            testID="ctx-area"
            style={{ padding: 18, borderRadius: 12, borderWidth: 1, borderColor: '#8884' }}
          >
            <Text>Press and hold for actions</Text>
          </View>
        </ContextMenu>
        <CommandPalette
          trigger={<Button variant="surface">Open commands</Button>}
          label="Commands"
          onSelect={(item) => add(`cmd:${item.id}`)}
          items={[
            { id: 'new-file', label: 'New file', group: 'File', shortcut: 'N' },
            { id: 'open-settings', label: 'Open settings', group: 'App', shortcut: ',' },
            { id: 'toggle-theme', label: 'Toggle theme', group: 'App', keywords: ['dark', 'light'] },
          ]}
        />
        <Log>{log}</Log>
      </View>
    );
  },
  data() {
    const [log, add] = useLog();
    return (
      <View style={{ gap: 16 }}>
        <Breadcrumb
          maxItems={3}
          items={[
            { label: 'Home', onPress: () => add('bc:home') },
            { label: 'Library', onPress: () => add('bc:lib') },
            { label: 'Components', onPress: () => add('bc:comp') },
            { label: 'Table' },
          ]}
        />
        <Stepper
          current={1}
          steps={[
            { id: 's1', label: 'Account' },
            { id: 's2', label: 'Details' },
            { id: 's3', label: 'Review' },
          ]}
          onStepClick={(idx) => add(`step:${idx}`)}
        />
        <Table
          caption="Inventory"
          rowKey={(row) => row.id}
          rows={TABLE_ROWS}
          columns={[
            { id: 'name', header: 'Name', accessor: (r) => r.name, sortable: true, width: 120 },
            { id: 'group', header: 'Group', accessor: (r) => r.group, width: 100 },
            { id: 'count', header: 'Count', accessor: (r) => r.count, align: 'end', sortable: true, width: 90 },
          ]}
          onSortChange={(sort) => add(`sort:${sort.columnId ?? 'none'}:${sort.direction ?? 'none'}`)}
          onSelectionChange={(keys) => add(`sel:${keys.join(',') || 'none'}`)}
        />
        <Pagination totalItems={90} pageSize={10} defaultPage={1} onPageChange={(p) => add(`page:${p}`)} />
        <Accordion
          defaultValue={['one']}
          items={[
            { value: 'one', title: 'Shipping', content: 'Ships within 2 business days.' },
            { value: 'two', title: 'Returns', content: 'Free returns within 30 days.' },
          ]}
          onValueChange={(v) => add(`acc:${v.join(',') || 'none'}`)}
        />
        <Log>{log}</Log>
      </View>
    );
  },
};
