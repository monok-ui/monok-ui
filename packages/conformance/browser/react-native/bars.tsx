import * as React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native-web';
import {
  ActionSheet,
  BackButton,
  Button,
  Chip,
  List,
  ListItem,
  NavigationBar,
  Notification,
  PageControl,
  PullToRefresh,
  ScrollEdge,
  SearchField,
  Sidebar,
  SwipeActions,
  Switch,
  TabBar,
  Toolbar,
  useScrollOffset,
} from '@monok-style/react-native';
import { Log, useLog } from './shared';

const DotIcon = ({ color }: { color: string }) => (
  <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: color }} />
);

const SmallSquare = ({ color }: { color: string }) => (
  <View style={{ width: 18, height: 18, borderRadius: 5, backgroundColor: color }} />
);

export const barScenes: Record<string, () => React.ReactElement> = {
  'nav-bar'() {
    const [log, add] = useLog();
    const scroll = useScrollOffset();
    return (
      <View style={{ flex: 1, margin: -24 }}>
        <NavigationBar
          title="Library"
          subtitle="12 items"
          largeTitle
          scrollOffset={scroll.scrollOffset}
          leading={<BackButton label="Home" onPress={() => add('back')} />}
          trailing={
            <Pressable
              role="button"
              onPress={() => add('edit')}
              style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 }}
            >
              <Text style={{ fontSize: 16, fontWeight: '500', color: '#007AFF' }}>Edit</Text>
            </Pressable>
          }
          below={<SearchField placeholder="Filter library" onSubmit={(q) => add(`q:${q}`)} />}
        />
        <ScrollView
          testID="nav-scroll"
          tabIndex={0}
          onScroll={scroll.onScroll}
          scrollEventThrottle={scroll.scrollEventThrottle}
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 16, gap: 12 }}
        >
          <Log>{log}</Log>
          {Array.from({ length: 18 }, (_, i) => (
            <View key={i} style={{ padding: 14, borderRadius: 12, backgroundColor: 'rgba(128,128,128,0.12)' }}>
              <Text>Row {i + 1}</Text>
            </View>
          ))}
        </ScrollView>
      </View>
    );
  },

  toolbar() {
    const [log, add] = useLog();
    const [bold, setBold] = React.useState(false);
    return (
      <View style={{ flex: 1, gap: 16 }}>
        <Text>Page content under floating toolbar</Text>
        <Log>{log}</Log>
        <Toolbar
          aria-label="Formatting"
          placement="bottom"
          onSelect={(id) => add(id)}
          items={[
            [
              {
                id: 'bold',
                label: 'Bold',
                pressed: bold,
                onSelect: () => setBold((b) => !b),
              },
              { id: 'italic', label: 'Italic' },
            ],
            'spacer',
            [{ id: 'share', label: 'Share' }],
          ]}
        />
      </View>
    );
  },

  'tab-bar'() {
    const [log, add] = useLog();
    const [tab, setTab] = React.useState('home');
    return (
      <View style={{ flex: 1, gap: 16 }}>
        <Text testID="active-tab">Active: {tab}</Text>
        <Log>{log}</Log>
        <TabBar
          aria-label="Primary"
          fixed
          value={tab}
          onValueChange={(next) => {
            setTab(next);
            add(`select:${next}`);
          }}
          onReselect={(same) => add(`reselect:${same}`)}
          items={[
            { value: 'home', label: 'Home', icon: <SmallSquare color="#007AFF" /> },
            { value: 'inbox', label: 'Inbox', icon: <SmallSquare color="#FF3B30" />, badge: 3 },
            { value: 'explore', label: 'Explore', icon: <SmallSquare color="#34C759" /> },
            { value: 'settings', label: 'Settings', icon: <SmallSquare color="#8E8E93" /> },
          ]}
          action={
            <Pressable
              role="button"
              aria-label="New item"
              onPress={() => add('action')}
              style={{ width: 60, height: 60, alignItems: 'center', justifyContent: 'center' }}
            >
              <Text style={{ fontSize: 24, fontWeight: '400' }}>+</Text>
            </Pressable>
          }
        />
      </View>
    );
  },

  'search-field'() {
    const [log, add] = useLog();
    return (
      <View style={{ gap: 16 }}>
        <SearchField
          aria-label="Search fruits"
          cancelable
          onValueChange={(v) => add(`val:${v || 'empty'}`)}
          onSubmit={(v) => add(`submit:${v}`)}
          onCancel={() => add('cancel')}
        />
        <Log>{log}</Log>
      </View>
    );
  },

  list() {
    const [log, add] = useLog();
    const [alerts, setAlerts] = React.useState(true);
    return (
      <View style={{ gap: 16 }}>
        <List header="Settings" footer="Synced across your devices.">
          <ListItem
            title="Account"
            description="Sign in & security"
            icon={<DotIcon color="#007AFF" />}
            value="Ada"
            chevron
            onPress={() => add('account')}
          />
          <ListItem
            title="Notifications"
            icon={<DotIcon color="#FF9500" />}
            action={<Switch aria-label="Notifications" checked={alerts} onCheckedChange={setAlerts} />}
          />
          <ListItem title="Selected Row" selected onPress={() => add('selected')} />
          <ListItem title="Delete Account" destructive onPress={() => add('delete')} />
        </List>
        <Log>{log}</Log>
      </View>
    );
  },

  sidebar() {
    const [log, add] = useLog();
    const [open, setOpen] = React.useState(false);
    const [selected, setSelected] = React.useState('inbox');
    return (
      <Sidebar
        label="Navigation"
        open={open}
        onOpenChange={setOpen}
        value={selected}
        onValueChange={(v) => {
          setSelected(v);
          add(v);
        }}
        header={<Text style={{ fontSize: 18, fontWeight: '700' }}>Workspace</Text>}
        footer={<Text style={{ fontSize: 13, opacity: 0.7 }}>v1.0</Text>}
        groups={[
          {
            label: 'Main',
            collapsible: true,
            items: [
              { value: 'inbox', label: 'Inbox', badge: 5 },
              { value: 'drafts', label: 'Drafts' },
              { value: 'archive', label: 'Archive', disabled: true },
            ],
          },
          {
            label: 'More',
            items: [{ value: 'settings', label: 'Settings' }],
          },
        ]}
      >
        <View style={{ gap: 12 }}>
          <Button onPress={() => setOpen(true)}>Open Menu</Button>
          <Text testID="sidebar-value">Page: {selected}</Text>
          <Log>{log}</Log>
        </View>
      </Sidebar>
    );
  },

  'scroll-edge'() {
    return (
      <View style={{ height: 320, position: 'relative', overflow: 'hidden', borderRadius: 16 }}>
        <ScrollView tabIndex={0} contentContainerStyle={{ paddingVertical: 56, paddingHorizontal: 16, gap: 10 }}>
          {Array.from({ length: 14 }, (_, i) => (
            <View key={i} style={{ padding: 12, borderRadius: 10, backgroundColor: 'rgba(0,122,255,0.16)' }}>
              <Text>Scroll item {i + 1}</Text>
            </View>
          ))}
        </ScrollView>
        <ScrollEdge side="top" size={64} />
        <ScrollEdge side="bottom" size={64} />
      </View>
    );
  },

  chip() {
    const [log, add] = useLog();
    const [selected, setSelected] = React.useState(false);
    const [removed, setRemoved] = React.useState(false);
    return (
      <View style={{ gap: 16 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <Chip selected={selected} onSelectedChange={(next) => { setSelected(next); add(`sel:${next}`); }}>
            Design
          </Chip>
          {!removed ? (
            <Chip icon={<DotIcon color="#34C759" />} onRemove={() => { setRemoved(true); add('removed'); }}>
              Swift
            </Chip>
          ) : null}
          <Chip disabled>Locked</Chip>
        </View>
        <Log>{log}</Log>
      </View>
    );
  },

  'swipe-actions'() {
    const [log, add] = useLog();
    return (
      <View style={{ gap: 16 }}>
        <List header="Messages">
          <SwipeActions
            leading={[{ id: 'pin', label: 'Pin', onAction: () => add('pin-1') }]}
            trailing={[
              { id: 'flag', label: 'Flag', onAction: () => add('flag-1') },
              { id: 'delete', label: 'Delete', destructive: true, onAction: () => add('del-1') },
            ]}
          >
            <ListItem title="Weekly update" description="Swipe left or right" />
          </SwipeActions>
          <SwipeActions
            trailing={[{ id: 'delete', label: 'Delete', destructive: true, onAction: () => add('del-2') }]}
          >
            <ListItem title="Design review" description="Second row" />
          </SwipeActions>
        </List>
        <Log>{log}</Log>
      </View>
    );
  },

  'action-sheet'() {
    const [log, add] = useLog();
    return (
      <View style={{ gap: 16 }}>
        <ActionSheet
          trigger={<Button>Share Photo</Button>}
          title="Share Photo"
          description="Choose where to send this image."
          onSelect={(id) => add(id)}
          onOpenChange={(open, reason) => {
            if (!open) add(`close:${reason ?? ''}`);
          }}
          items={[
            { id: 'copy', label: 'Copy Link' },
            { id: 'save', label: 'Save to Files' },
            { id: 'disabled', label: 'AirDrop (Unavailable)', disabled: true },
            { id: 'delete', label: 'Delete Photo', destructive: true },
          ]}
        />
        <Log>{log}</Log>
      </View>
    );
  },

  'page-control'() {
    const [log, add] = useLog();
    const [page, setPage] = React.useState(0);
    return (
      <View style={{ gap: 16, alignItems: 'center' }}>
        <Text testID="page-value">Page {page + 1}</Text>
        <PageControl
          count={12}
          page={page}
          onPageChange={(next) => {
            setPage(next);
            add(`p:${next}`);
          }}
        />
        <Log>{log}</Log>
      </View>
    );
  },

  'pull-to-refresh'() {
    const [log, add] = useLog();
    const [count, setCount] = React.useState(0);
    return (
      <View style={{ height: 320, gap: 8 }}>
        <Log>{log}</Log>
        <PullToRefresh
          onRefresh={async () => {
            await new Promise((done) => setTimeout(done, 150));
            setCount((c) => c + 1);
            add(`refresh:${count + 1}`);
          }}
        >
          <View style={{ gap: 10, paddingBottom: 20 }}>
            <Text testID="ptr-count">Refreshed {count} times</Text>
            {Array.from({ length: 8 }, (_, i) => (
              <View key={i} style={{ padding: 14, borderRadius: 12, backgroundColor: 'rgba(128,128,128,0.12)' }}>
                <Text>Feed item {i + 1}</Text>
              </View>
            ))}
          </View>
        </PullToRefresh>
      </View>
    );
  },

  notification() {
    const [log, add] = useLog();
    const [open, setOpen] = React.useState(false);
    return (
      <View style={{ gap: 12 }}>
        <Button onPress={() => setOpen(true)}>Show Notification</Button>
        <Notification
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            if (!next) add('closed');
          }}
          icon={<SmallSquare color="#007AFF" />}
          title="New Message"
          time="now"
          description="Meeting starts in 10 minutes."
          durationMs={0}
          onPress={() => add('pressed')}
        />
        <Log>{log}</Log>
      </View>
    );
  },
};
