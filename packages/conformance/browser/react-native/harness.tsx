import * as React from 'react';
import { createRoot } from 'react-dom/client';
import * as RN from 'react-native-web';
import { liquidGlass } from '@monok-ui/design-liquid-glass/rn';
import {
  Button,
  Checkbox,
  Combobox,
  Dialog,
  DropdownMenu,
  Input,
  MonokNativeProvider,
  Popover,
  Select,
  setRnPrimitives,
  Switch,
  Tabs,
  Toaster,
  Tooltip,
  toast,
} from '@monok-ui/react-native';
import { barScenes } from './bars';
import { formScenes } from './forms';
import { gestureScenes } from './gestures';
import { FRUIT, Log, useLog } from './shared';

const { View, Text, ScrollView } = RN;

/** The browser has no hardware back button, so tests press it through `window.pressBack()`. */
const backHandlers: Array<() => boolean> = [];
(window as unknown as { pressBack: () => void }).pressBack = () => {
  for (const handler of backHandlers.slice().reverse()) if (handler()) return;
};
const rtl = new URLSearchParams(location.search).get('dir') === 'rtl';
setRnPrimitives({
  ...RN,
  I18nManager: { getConstants: () => ({ isRTL: rtl }) },
  BackHandler: {
    addEventListener: (_event: string, handler: () => boolean) => {
      backHandlers.push(handler);
      return { remove: () => backHandlers.splice(backHandlers.indexOf(handler), 1) };
    },
  },
} as never);

const scenes: Record<string, () => React.ReactElement> = {
  controls() {
    const [log, add] = useLog();
    return (
      <>
        <Button onPress={() => add('press')}>Send</Button>
        <Button variant="surface" onPress={() => new Promise((done) => setTimeout(done, 400))} doneLabel="Saved">
          Save
        </Button>
        <Button disabled onPress={() => add('never')}>
          Off
        </Button>
        <Checkbox label="Accept terms" description="Needed to continue" onCheckedChange={(on) => add(`terms:${on}`)} />
        <Switch label="Alerts" defaultChecked onCheckedChange={(on) => add(`alerts:${on}`)} />
        <Input label="Email" clearable onValueChange={(text) => add(text || 'empty')} />
        <Input label="Broken" error="Enter a name" />
        <Log>{log}</Log>
      </>
    );
  },
  select() {
    const [log, add] = useLog();
    return (
      <>
        <Select label="Fruit" items={FRUIT} onValueChange={add} />
        <Log>{log}</Log>
        <ScrollView testID="clip" style={{ height: 60, flexGrow: 0 }}>
          <Select aria-label="Clipped" items={FRUIT} />
        </ScrollView>
        <View style={{ position: 'absolute', bottom: 8, left: 24, width: 240 }}>
          <Select aria-label="At the bottom" items={FRUIT} />
        </View>
      </>
    );
  },
  combobox() {
    const [log, add] = useLog();
    return (
      <>
        <Combobox label="Fruit" items={FRUIT} onValueChange={(value) => add(value || 'empty')} />
        <Log>{log}</Log>
      </>
    );
  },
  menu() {
    const [log, add] = useLog();
    return (
      <>
        <DropdownMenu
          trigger={<Button>Actions</Button>}
          onSelect={(item) => add(item.id)}
          items={[
            { type: 'label', label: 'Project' },
            { id: 'edit', label: 'Edit' },
            { id: 'archive', label: 'Archive', disabled: true },
            { type: 'separator' },
            { id: 'delete', label: 'Delete', destructive: true, onSelect: () => add('own') },
          ]}
        />
        <Log>{log}</Log>
      </>
    );
  },
  popover() {
    return (
      <Popover trigger={<Button>Filters</Button>} aria-label="Filters">
        {({ close }) => (
          <View style={{ gap: 12 }}>
            <Select label="Fruit" items={FRUIT} />
            <Button onPress={close}>Done</Button>
          </View>
        )}
      </Popover>
    );
  },
  tooltip() {
    return (
      <View style={{ paddingTop: 80 }}>
        <Tooltip content="Copies the link" durationMs={300}>
          <Button>Copy</Button>
        </Tooltip>
      </View>
    );
  },
  dialog() {
    const [log, add] = useLog();
    return (
      <>
        <Dialog
          trigger={<Button>Invite</Button>}
          title="Invite a teammate"
          description="They get an email."
          onOpenChange={(open, reason) => add(`${open}:${reason ?? ''}`)}
          footer={({ close }) => <Button onPress={close}>Send invite</Button>}
        >
          <Input label="Email" />
          <Select label="Role" items={FRUIT} />
        </Dialog>
        <Log>{log}</Log>
      </>
    );
  },
  tabs() {
    return (
      <Tabs
        items={[
          { value: 'one', label: 'One', content: <Text>First panel</Text> },
          { value: 'two', label: 'Two', content: <Text>Second panel</Text>, disabled: true },
          { value: 'three', label: 'Three', content: <Text>Third panel</Text> },
        ]}
      />
    );
  },
  toast() {
    const [log, add] = useLog();
    return (
      <>
        <Button onPress={() => void toast.success('Saved', { durationMs: 500 })}>Short</Button>
        <Button
          onPress={() => void toast('Archived', { durationMs: 0, action: { label: 'Undo', onClick: () => add('undo') } })}
        >
          With action
        </Button>
        <Log>{log}</Log>
      </>
    );
  },
  ...barScenes,
  ...gestureScenes,
  ...formScenes,
};

const params = new URLSearchParams(location.search);
/** Stands in for a native blur library. */
const glass = liquidGlass({
  renderBlur: () => (
    <View style={{ position: 'absolute', inset: 0, backdropFilter: 'blur(16px) saturate(1.8)' } as object} />
  ),
});
const design = params.get('design') !== 'glass' ? undefined : params.get('blur') === 'none' ? liquidGlass() : glass;
const Scene = scenes[params.get('scene') ?? 'controls']!;

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* `dir` does here what the system's setting does on a device. */}
    <View {...({ dir: rtl ? 'rtl' : 'ltr' } as object)} style={{ flex: 1 }}>
      <MonokNativeProvider design={design} mode={(params.get('mode') as 'light' | 'dark') ?? 'light'} locale={params.get('locale') ?? 'en-US'}>
        <View testID="scene" style={{ flex: 1, padding: 24, gap: 14 }}>
          <Scene />
        </View>
        <Toaster />
      </MonokNativeProvider>
    </View>
  </React.StrictMode>
);
