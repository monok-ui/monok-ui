import * as React from 'react';
import { Text, View } from 'react-native-web';
import {
  Button,
  ColorWell,
  Dialog,
  DropdownMenu,
  EditMenu,
  Fab,
  ListIndex,
  Message,
  MessageBar,
  MessageList,
  ReorderList,
  Sheet,
  Tip,
  WheelDatePicker,
  WheelPicker,
} from '@monok-style/react-native';
import { Log, useLog } from './shared';

const HOURS = Array.from({ length: 12 }, (_, idx) => ({
  value: String(idx + 1),
  label: String(idx + 1),
}));
const PERIODS = [
  { value: 'am', label: 'AM' },
  { value: 'pm', label: 'PM' },
];
const INDEX_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch) => ({
  id: ch,
  label: ch,
}));

export const gestureScenes: Record<string, () => React.ReactElement> = {
  wheel() {
    const [log, add] = useLog();
    return (
      <>
        <WheelPicker
          aria-label="Alarm time"
          defaultValue={{ hour: '9', period: 'am' }}
          columns={[
            { id: 'hour', label: 'Hour', items: HOURS, suffix: 'h' },
            { id: 'period', label: 'Period', items: PERIODS },
          ]}
          onValueChange={(next) => add(`${next.hour}:${next.period}`)}
        />
        <Log>{log}</Log>
      </>
    );
  },
  'wheel-date'() {
    const [log, add] = useLog();
    return (
      <>
        <WheelDatePicker
          mode="date"
          defaultValue="2026-06-15"
          min="2024-01-01"
          max="2028-12-31"
          onValueChange={add}
        />
        <Log>{log}</Log>
      </>
    );
  },
  chat() {
    const [messages, setMessages] = React.useState([
      { id: '1', from: 'other' as const, author: 'Maya', avatar: 'M', text: 'Are we still on for lunch?' },
      { id: '2', from: 'other' as const, author: 'Maya', avatar: 'M', text: 'I booked a table near the park.', time: '12:04' },
      { id: '3', from: 'me' as const, text: 'Yes, heading over now.', time: '12:05', status: 'Read' },
    ]);
    const [log, add] = useLog();
    return (
      <View style={{ flex: 1, minHeight: 480, justifyContent: 'space-between', gap: 12 }}>
        <View style={{ flex: 1, maxHeight: 380 }}>
          <MessageList typing>
            {messages.map((m) => (
              <Message
                key={m.id}
                from={m.from}
                author={m.author}
                avatar={m.avatar}
                time={m.time}
                status={m.status}
              >
                {m.text}
              </Message>
            ))}
          </MessageList>
        </View>
        <MessageBar
          placeholder="Message"
          onSend={(text) => {
            setMessages((all) => [...all, { id: String(all.length + 1), from: 'me', text, time: '12:06', status: 'Sent' }]);
            add(text);
          }}
        />
        <Log>{log}</Log>
      </View>
    );
  },
  reorder() {
    const [log, add] = useLog();
    const [items] = React.useState([
      { id: 'a', label: 'Inbox', description: 'Unread messages' },
      { id: 'b', label: 'Drafts', description: 'Saved notes' },
      { id: 'c', label: 'Archive', description: 'Older threads' },
      { id: 'd', label: 'Trash', description: 'Deleted items' },
    ]);
    return (
      <>
        <ReorderList items={items} aria-label="Folders" onReorder={(ids) => add(ids.join(','))} />
        <Log>{log}</Log>
      </>
    );
  },
  'color-well'() {
    const [log, add] = useLog();
    return (
      <View style={{ gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <ColorWell label="Accent color" defaultValue="#007AFF" onValueChange={add} />
          <Text>Accent color</Text>
        </View>
        <Log>{log}</Log>
      </View>
    );
  },
  fab() {
    const [log, add] = useLog();
    return (
      <View style={{ minHeight: 320, justifyContent: 'flex-end', gap: 12 }}>
        <Log>{log}</Log>
        <Fab
          label="New"
          extended
          position="bottom-end"
          items={[
            { id: 'note', label: 'Note', icon: <Text style={{ fontWeight: '700' }}>N</Text>, onSelect: () => add('note') },
            { id: 'photo', label: 'Photo', icon: <Text style={{ fontWeight: '700' }}>P</Text>, onSelect: () => add('photo') },
          ]}
        />
      </View>
    );
  },
  tip() {
    const [log, add] = useLog();
    return (
      <View style={{ gap: 20 }}>
        <Tip
          inline
          title="Swipe to archive"
          description="Pull any row to the start to keep your inbox clear."
          actions={[{ id: 'got-it', label: 'Got it', onSelect: () => add('inline-action') }]}
          onOpenChange={(open) => add(`inline:${open}`)}
        />
        <Tip
          defaultOpen={false}
          title="Pin favorites"
          description="Keep important folders at the top."
          target={<Button>Show tip</Button>}
          actions={[{ id: 'ok', label: 'OK', onSelect: () => add('float-action') }]}
          onOpenChange={(open) => add(`float:${open}`)}
        />
        <Log>{log}</Log>
      </View>
    );
  },
  'list-index'() {
    const [activeId, setActiveId] = React.useState('A');
    const [log, add] = useLog();
    return (
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'stretch', height: 420 }}>
        <View style={{ justifyContent: 'center', gap: 8 }}>
          <Text testID="active-letter">{activeId}</Text>
          <Log>{log}</Log>
        </View>
        <ListIndex
          items={INDEX_LETTERS}
          activeId={activeId}
          aria-label="Contacts index"
          onSelect={(id) => {
            setActiveId(id);
            add(id);
          }}
        />
      </View>
    );
  },
  'edit-menu'() {
    const [log, add] = useLog();
    return (
      <View style={{ paddingTop: 90, gap: 16 }}>
        <EditMenu
          items={[
            { id: 'copy', label: 'Copy', onSelect: () => add('copy') },
            { id: 'share', label: 'Share', onSelect: () => add('share') },
            { id: 'highlight', label: 'Highlight', onSelect: () => add('highlight') },
            { id: 'lookup', label: 'Look up', onSelect: () => add('lookup') },
            { id: 'delete', label: 'Delete', destructive: true, onSelect: () => add('delete') },
          ]}
        >
          <View style={{ padding: 14, borderRadius: 12, backgroundColor: '#E5E5EA' }}>
            <Text style={{ color: '#000000' }}>Long press this note</Text>
          </View>
        </EditMenu>
        <Log>{log}</Log>
      </View>
    );
  },
  sheet() {
    const [open, setOpen] = React.useState(false);
    const [detent, setDetent] = React.useState(0);
    const [log, add] = useLog();
    return (
      <>
        <Button onPress={() => setOpen(true)}>Open sheet</Button>
        <Button onPress={() => setDetent((d) => (d === 0 ? 1 : 0))}>Toggle height</Button>
        <Sheet
          open={open}
          onOpenChange={(next, reason) => {
            setOpen(next);
            add(`${next}:${reason ?? ''}`);
          }}
          title="Filter options"
          description="Drag the handle to resize or dismiss."
          draggable
          detents={[0.35, 0.72]}
          detent={detent}
          onDetentChange={(idx) => {
            setDetent(idx);
            add(`detent:${idx}`);
          }}
        >
          <Text>Sheet body content</Text>
        </Sheet>
        <Log>{log}</Log>
      </>
    );
  },
  'dialog-full'() {
    const [log, add] = useLog();
    return (
      <>
        <Dialog
          size="full"
          trigger={<Button>Open full</Button>}
          title="Full screen editor"
          description="Covers the entire viewport."
          onOpenChange={(open, reason) => add(`${open}:${reason ?? ''}`)}
          footer={({ close }) => <Button onPress={close}>Save</Button>}
        >
          <Text>Editor body inside full screen dialog.</Text>
        </Dialog>
        <Log>{log}</Log>
      </>
    );
  },
  submenu() {
    const [log, add] = useLog();
    return (
      <>
        <DropdownMenu
          trigger={<Button>Options</Button>}
          onSelect={(item) => add(item.id)}
          items={[
            { id: 'rename', label: 'Rename' },
            {
              type: 'submenu',
              id: 'share',
              label: 'Share',
              items: [
                { id: 'copy-link', label: 'Copy link' },
                { id: 'email', label: 'Send email' },
              ],
            },
            { type: 'separator' },
            { id: 'delete', label: 'Delete', destructive: true },
          ]}
        />
        <Log>{log}</Log>
      </>
    );
  },
};
