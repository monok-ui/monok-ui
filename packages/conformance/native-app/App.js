import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Button, Checkbox, Combobox, Dialog, DropdownMenu, Input, MonokNativeProvider, Popover, Select, Switch, Tabs, Toaster, Tooltip, toast } from '@monok-ui/react-native';

const fruit = ['Apple', 'Apricot', 'Banana', 'Cherry', 'Durian'].map((label) => ({ value: label.toLowerCase(), label }));

export default function App() {
  const [log, setLog] = useState('ready');
  return (
    <MonokNativeProvider>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingTop: 56, gap: 14 }}>
        <Text testID="log">log:{log}</Text>
        <Select label="Fruit" items={fruit} onValueChange={(v) => setLog('select-' + v)} />
        <Combobox label="Search" items={fruit} onValueChange={(v) => setLog('combo-' + v)} />
        <Input label="Email" clearable />
        <Checkbox label="Accept terms" onCheckedChange={(v) => setLog('check-' + v)} />
        <Switch label="Alerts" onCheckedChange={(v) => setLog('switch-' + v)} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <DropdownMenu trigger={<Button>Actions</Button>} items={[{ id: 'edit', label: 'Edit' }, { id: 'delete', label: 'Delete', destructive: true }]} onSelect={(i) => setLog('menu-' + i.id)} />
          <Popover trigger={<Button variant="surface">Details</Button>}>Popover text</Popover>
          <Tooltip content="Tooltip text"><Button variant="ghost">Hold me</Button></Tooltip>
          <Dialog trigger={<Button variant="ink">Invite</Button>} title="Invite a teammate" description="They get an email." onOpenChange={(o, r) => setLog('dialog-' + o + '-' + (r || ''))}><Input label="Name" /><Select label="Role" items={[{ value: 'viewer', label: 'Viewer' }, { value: 'editor', label: 'Editor' }]} onValueChange={(v) => setLog('role-' + v)} /></Dialog>
          <Button variant="surface" onPress={() => { toast.success('Saved it'); }}>Toast</Button>
        </View>
        <Tabs items={[{ value: 'a', label: 'One', content: <Text>Panel one</Text> }, { value: 'b', label: 'Two', content: <Text>Panel two</Text> }]} />
      </ScrollView>
      <Toaster />
    </MonokNativeProvider>
  );
}
