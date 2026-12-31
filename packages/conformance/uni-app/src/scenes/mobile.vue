<template>
  <block v-if="scene === 'navigation-bar'">
    <mk-navigation-bar title="Library" subtitle="12 items" large-title :scroll-top="navScroll">
      <template #leading>
        <mk-back-button label="Home" @press="add('back')" />
      </template>
      <template #trailing>
        <mk-button size="sm" variant="ghost" @press="add('edit')">Edit</mk-button>
      </template>
    </mk-navigation-bar>
    <mk-button @press="navScroll = navScroll > 0 ? 0 : 80">Toggle scroll</mk-button>
  </block>
  <block v-if="scene === 'toolbar'">
    <mk-toolbar aria-label="Editor" :items="toolbarItems" @select="add($event)" />
  </block>
  <block v-if="scene === 'tab-bar'">
    <mk-tab-bar v-model="tabBarValue" aria-label="Primary" :items="tabBarItems" @reselect="add('re:' + $event)" />
  </block>
  <block v-if="scene === 'tab-bars'">
    <mk-button size="sm" @press="floating = true">Float</mk-button>
    <mk-tab-bar
      v-for="shape in shapes"
      :key="shape"
      :aria-label="shape"
      :variant="shape"
      :floating="floating"
      :items="shapeItems"
      @update:model-value="add(shape + ':' + $event)"
      @reselect="add('again:' + $event)"
    >
      <template #icon><view class="scene-icon" /></template>
    </mk-tab-bar>
    <mk-tab-bar
      v-for="shape in shapesWithAction"
      :key="shape"
      :aria-label="shape"
      :variant="shape"
      :floating="floating"
      :items="shapeItems"
      action-label="Create"
      @update:model-value="add(shape + ':' + $event)"
      @reselect="add('again:' + $event)"
      @action="add(shape + ':create')"
    >
      <template #icon><view class="scene-icon" /></template>
      <template #action><view class="scene-icon" /></template>
    </mk-tab-bar>
  </block>
  <block v-if="scene.startsWith('tab-bar-fixed')">
    <mk-button size="sm" @press="scrolling = true">Scroll</mk-button>
    <mk-tab-bar
      aria-label="Primary"
      :variant="scene === 'tab-bar-fixed' ? 'capsule' : 'notch'"
      :floating="scene === 'tab-bar-fixed-floating'"
      :items="shapeItems"
      fixed
      minimize-on-scroll
      :minimized="scrolling"
      action-label="Create"
      @action="add('create')"
    >
      <template #icon><view class="scene-icon" /></template>
      <template #action><view class="scene-icon" /></template>
    </mk-tab-bar>
  </block>
  <block v-if="scene === 'search-field'">
    <mk-search-field v-model="search" cancelable placeholder="Search files" @submit="add('submit:' + $event)" @cancel="add('cancel')" />
  </block>
  <block v-if="scene === 'list'">
    <mk-list header="Settings" footer="Tap a row to trigger it">
      <mk-list-item title="Account" description="Manage profile" value="Kiki" pressable chevron @press="add('account')" />
      <mk-list-item title="Privacy" pressable chevron @press="add('privacy')" />
      <mk-list-item title="Disabled" pressable disabled @press="add('never')" />
      <mk-list-item title="Sign out" pressable destructive @press="add('signout')" />
    </mk-list>
  </block>
  <block v-if="scene === 'sidebar'">
    <mk-button @press="sidebarOpen = true">Open sidebar</mk-button>
    <mk-sidebar v-model="sidebarValue" v-model:open="sidebarOpen" label="Navigation" :groups="sidebarGroups">
      <text>Main content: {{ sidebarValue }}</text>
    </mk-sidebar>
  </block>
  <block v-if="scene === 'chip'">
    <mk-chip label="Filter" :selected="chipSelected" interactive removable @selected-change="(next: boolean) => { chipSelected = next; }" @remove="add('removed')" />
    <mk-chip label="Static" />
  </block>
  <block v-if="scene === 'swipe-actions'">
    <mk-swipe-actions
      v-model:open="swipeOpen"
      :leading="leadingActions"
      :trailing="trailingActions"
      @action="(id, side) => add(side + ':' + id)"
    >
      <view style="padding: 16px; min-height: 52px; box-sizing: border-box;">Swipe or long-press me</view>
    </mk-swipe-actions>
    <mk-button size="sm" variant="surface" @press="swipeOpen = 'trailing'">Reveal trailing</mk-button>
  </block>
  <block v-if="scene === 'action-sheet'">
    <mk-action-sheet
      v-model:open="actionSheetOpen"
      title="Photo options"
      description="Choose an action."
      :items="actionSheetItems"
      @select="add($event)"
    >
      <template #trigger><mk-button>More</mk-button></template>
    </mk-action-sheet>
  </block>
  <block v-if="scene === 'page-control'">
    <mk-page-control v-model:page="pageIndex" :count="5" aria-label="Slides" />
    <text>Page {{ pageIndex + 1 }}</text>
  </block>
  <block v-if="scene === 'pull-to-refresh'">
    <mk-pull-to-refresh :on-refresh="doRefresh" height="200px">
      <view style="padding: 16px;">Refreshed {{ refreshCount }} times</view>
    </mk-pull-to-refresh>
  </block>
  <block v-if="scene === 'notification'">
    <mk-button @press="notifOpen = true">Show notification</mk-button>
    <mk-notification
      v-model:open="notifOpen"
      title="Build passed"
      description="All checks green"
      time="now"
      :duration-ms="0"
      @press="add('notif-press')"
    />
  </block>
  <block v-if="scene === 'wheel-picker'">
    <mk-wheel-picker v-model="wheelVal" :columns="wheelCols" aria-label="Drink" @update:model-value="add($event.size + ':' + $event.temp)" />
  </block>
  <block v-if="scene === 'wheel-date-picker'">
    <mk-wheel-date-picker v-model="dateVal" mode="date" min="2025-01-01" max="2027-12-31" @update:model-value="add($event)" />
    <text>{{ dateVal }}</text>
  </block>
  <block v-if="scene === 'chat'">
    <mk-message-list typing height="200px">
      <mk-message from="other" author="Sam" time="09:41">Hello there</mk-message>
      <mk-message from="me" status="Read">Hi Sam!</mk-message>
      <mk-message v-for="(msg, i) in sentMessages" :key="i" from="me">{{ msg }}</mk-message>
    </mk-message-list>
    <mk-message-bar v-model="draft" @send="onSend" />
  </block>
  <block v-if="scene === 'reorder-list'">
    <mk-reorder-list :items="reorderItems" aria-label="Tasks" @reorder="add($event.join(','))" />
  </block>
  <block v-if="scene === 'color-well'">
    <mk-color-well v-model="colorVal" label="Theme color" @update:model-value="add($event)" />
    <text>{{ colorVal }}</text>
  </block>
  <block v-if="scene === 'fab'">
    <mk-fab label="Create" extended :items="fabItems" @select="add($event)" />
  </block>
  <block v-if="scene === 'tip'">
    <mk-tip v-model:open="tipOpen" title="Quick tip" description="Tap to explore." inline :actions="tipActions" @action="add($event)" />
  </block>
  <block v-if="scene === 'list-index'">
    <mk-list-index :items="indexItems" :active-id="indexActive" @select="onIndexSelect" />
    <text>Active: {{ indexActive }}</text>
  </block>
  <block v-if="scene === 'sheet'">
    <mk-sheet
      v-model:open="sheetOpen"
      v-model:detent="sheetDetent"
      title="Filters"
      :detents="[0.35, 0.7]"
      draggable
    >
      <template #trigger><mk-button>Open sheet</mk-button></template>
      <text>Detent {{ sheetDetent }}</text>
      <mk-button size="sm" variant="surface" @press="sheetOpen = false">Done</mk-button>
    </mk-sheet>
  </block>
  <block v-if="scene === 'submenu'">
    <mk-dropdown-menu label="Options" :items="submenuItems" @select="add($event)">
      <template #trigger><mk-button>Menu</mk-button></template>
    </mk-dropdown-menu>
  </block>
  <block v-if="scene === 'controls-extra'">
    <mk-slider v-model="sliderVal" label="Volume" show-value @change="changes += 1" @commit="add('volume:' + $event)" />
    <text data-testid="changes">{{ changes }}</text>
    <mk-radio-group v-model="radioVal" label="Size" :items="radioItems" />
    <mk-textarea v-model="bio" label="Bio" placeholder="Write here" />
    <mk-pin-input v-model="pin" label="Code" :length="4" @complete="add('pin:' + $event)" />
    <mk-toggle-group v-model="toggleVal" label="Format" :items="toggleItems" multiple />
    <mk-number-input v-model="numVal" label="Quantity" :min="0" :max="5" />
    <mk-progress :value="65" label="Upload" show-value />
    <mk-skeleton :rows="2" avatar />
    <mk-spinner loading show-label />
    <mk-avatar name="Ada Lovelace" />
    <mk-alert title="Heads up" description="Saved locally" tone="info" dismissible @dismiss="add('alert-dismiss')" />
    <mk-badge label="New" tone="accent" />
    <mk-card title="Summary" description="Ready to ship" interactive @press="add('card')" />
    <mk-accordion :items="accordionItems" />
    <mk-stepper :steps="stepperItems" :current="1" interactive @select="(_, v) => add('step:' + v)" />
    <mk-pagination v-model:page="pagerPage" :total-items="50" :page-size="10" @change="add('page:' + $event)" />
  </block>
  <block v-if="scene === 'alert-dialog'">
    <mk-alert-dialog
      title="Delete this project?"
      description="Its files are gone for good."
      confirm-label="Delete"
      destructive
      :action="remove"
      @confirm="add('confirm')"
      @error="add('failed')"
      @open-change="(next, reason) => add(next + ':' + (reason || ''))"
    >
      <template #trigger><mk-button variant="danger">Delete project</mk-button></template>
    </mk-alert-dialog>
  </block>
  <block v-if="scene === 'context-menu'">
    <view style="width: 100%">
      <mk-context-menu :items="contextItems" label="File" @select="add($event)" @open-change="add('open:' + $event)">
        <view style="padding: 24px 16px" @tap="add('tap')">Hold report.pdf</view>
      </mk-context-menu>
      <mk-context-menu :items="contextItems" disabled><view style="padding: 24px 16px">Hold nothing</view></mk-context-menu>
    </view>
  </block>
  <block v-if="scene === 'date-picker'">
    <view style="width: 280px">
      <mk-date-picker
        v-model="day"
        label="Start"
        description="First day of the trip"
        min="2026-06-10"
        max="2026-07-20"
        :is-date-disabled="(date: string) => date === '2026-06-17'"
        @change="add($event || 'none')"
      />
      <mk-date-picker label="End" disabled />
      <mk-date-picker label="Return" error="Choose a day" />
    </view>
  </block>
  <block v-if="scene === 'file-upload'">
    <view style="width: 280px">
      <mk-file-upload
        label="Files"
        :accept="['.txt', '.png']"
        :max-size="1000"
        :max-files="2"
        @change="(files) => add('files:' + files.map((it) => it.name).join('+'))"
        @reject="(files) => add('no:' + files.map((it) => it.reason).join('+'))"
      />
    </view>
  </block>
  <block v-if="scene === 'table'">
    <mk-table
      v-model:selected-keys="picked"
      caption="Team"
      :columns="tableColumns"
      :rows="tableRows"
      :row-key="(row) => row.name"
      :default-sort="{ columnId: 'hours', direction: 'desc' }"
      @update:selected-keys="add('keys:' + $event.join('+'))"
      @update:sort="add(($event.columnId || 'none') + ':' + ($event.direction || ''))"
    >
      <template #cell="{ column, row, value }">
        <mk-badge v-if="column.id === 'role'" :label="row.role" />
        <text v-else>{{ value }}</text>
      </template>
    </mk-table>
    <mk-table :columns="tableColumns" :rows="[]" :row-key="(row) => row.name" empty="Nobody yet" />
    <mk-table :columns="tableColumns" :rows="[]" :row-key="(row) => row.name" loading />
  </block>
  <block v-if="scene === 'structure'">
    <mk-breadcrumb :items="crumbs" :max-items="3" @select="(item, index) => add(index + ':' + item.label)" />
    <mk-separator />
    <mk-empty-state title="No projects" description="Create one to get started.">
      <template #icon><text>+</text></template>
      <template #action><mk-button @press="add('create')">New project</mk-button></template>
    </mk-empty-state>
    <mk-separator label="or" />
    <view style="display: flex; align-items: center; gap: 12px; height: 24px">
      <text>Left</text><mk-separator orientation="vertical" :decorative="false" /><text>Right</text>
    </view>
  </block>
</template>

<script setup lang="ts">
import { ref } from 'vue';

defineProps<{ scene: string; add: (entry: string) => void }>();

const navScroll = ref(0);
const toolbarItems = [
  [
    { id: 'bold', label: 'Bold', pressed: true },
    { id: 'italic', label: 'Italic' },
  ],
  'spacer' as const,
  [{ id: 'share', label: 'Share' }],
];
const tabBarValue = ref('home');
const tabBarItems = [
  { value: 'home', label: 'Home' },
  { value: 'search', label: 'Search' },
  { value: 'alerts', label: 'Alerts', badge: 3 },
];
const shapes = ['line', 'swap', 'expand', 'curve'] as const;
const shapesWithAction = ['pill', 'notch', 'bump'] as const;
const shapeItems = [
  { value: 'home', label: 'Home' },
  { value: 'search', label: 'Search' },
  { value: 'inbox', label: 'Inbox', badge: 120, badgeLabel: '120 unread' },
  { value: 'me', label: 'Profile', badge: true, badgeLabel: 'Updated' },
];
const floating = ref(false);
const scrolling = ref(false);
const search = ref('');
const sidebarOpen = ref(false);
const sidebarValue = ref('inbox');
const sidebarGroups = [
  {
    label: 'Mail',
    items: [
      { value: 'inbox', label: 'Inbox', badge: 4 },
      { value: 'sent', label: 'Sent' },
    ],
  },
  {
    label: 'More',
    collapsible: true,
    items: [{ value: 'archive', label: 'Archive' }],
  },
];
const chipSelected = ref(false);
const swipeOpen = ref<'leading' | 'trailing' | null>(null);
const leadingActions = [{ id: 'pin', label: 'Pin' }];
const trailingActions = [
  { id: 'more', label: 'More' },
  { id: 'delete', label: 'Delete', destructive: true },
];
const actionSheetOpen = ref(false);
const actionSheetItems = [
  { id: 'share', label: 'Share' },
  { id: 'delete', label: 'Delete', destructive: true },
  { id: 'disabled', label: 'Disabled', disabled: true },
];
const pageIndex = ref(0);
const refreshCount = ref(0);
const notifOpen = ref(false);
const wheelVal = ref({ size: 'm', temp: 'hot' });
const wheelCols = [
  {
    id: 'size',
    label: 'Size',
    items: [
      { value: 's', label: 'Small' },
      { value: 'm', label: 'Medium' },
      { value: 'l', label: 'Large' },
    ],
  },
  {
    id: 'temp',
    label: 'Temp',
    items: [
      { value: 'hot', label: 'Hot' },
      { value: 'iced', label: 'Iced' },
    ],
  },
];
const dateVal = ref('2026-06-15');
const draft = ref('');
const sentMessages = ref<string[]>([]);
const reorderItems = [
  { id: 'a', label: 'First' },
  { id: 'b', label: 'Second' },
  { id: 'c', label: 'Third' },
];
const colorVal = ref('#007AFF');
const fabItems = [
  { id: 'note', label: 'New note' },
  { id: 'photo', label: 'Photo' },
];
const tipOpen = ref(true);
const tipActions = [{ id: 'got-it', label: 'Got it' }];
const indexItems = ['A', 'B', 'C', 'D', 'E'].map((ch) => ({ id: ch.toLowerCase(), label: ch }));
const indexActive = ref('a');
const sheetOpen = ref(false);
const sheetDetent = ref(0);
const submenuItems = [
  { id: 'rename', label: 'Rename' },
  {
    type: 'submenu' as const,
    id: 'share',
    label: 'Share',
    items: [
      { id: 'copy-link', label: 'Copy link' },
      { id: 'email', label: 'Email' },
    ],
  },
];

let failing = true;
/** Fails once, then works. */
const remove = () =>
  new Promise<void>((done, fail) =>
    setTimeout(() => {
      if (failing) fail(new Error('Offline'));
      else done();
      failing = false;
    }, 300)
  );
const contextItems = [
  { id: 'rename', label: 'Rename' },
  { type: 'separator' as const },
  {
    type: 'submenu' as const,
    id: 'share',
    label: 'Share',
    items: [
      { id: 'copy-link', label: 'Copy link' },
      { id: 'email', label: 'Email' },
    ],
  },
  { id: 'delete', label: 'Delete', destructive: true },
];
const day = ref<string | null>('2026-06-15');
const picked = ref<string[]>([]);
const tableColumns = [
  { id: 'name', header: 'Name', accessor: (row: { name: string }) => row.name, sortable: true },
  { id: 'role', header: 'Role', accessor: (row: { role: string }) => row.role },
  { id: 'hours', header: 'Hours', accessor: (row: { hours: number }) => row.hours, sortable: true, align: 'end' as const },
];
const tableRows = [
  { name: 'Ada', role: 'Owner', hours: 12 },
  { name: 'Ben', role: 'Editor', hours: 7 },
  { name: 'Cleo', role: 'Viewer', hours: 31 },
];
const crumbs = [
  { label: 'Home', href: '/pages/index/index' },
  { label: 'Teams', href: '/pages/index/index' },
  { label: 'Design', href: '/pages/index/index' },
  { label: 'Files', href: '/pages/index/index' },
  { label: 'Report' },
];

const sliderVal = ref(40);
const changes = ref(0);
const radioVal = ref('m');
const radioItems = [
  { value: 's', label: 'Small' },
  { value: 'm', label: 'Medium' },
];
const bio = ref('');
const pin = ref('');
const toggleVal = ref(['bold']);
const toggleItems = [
  { value: 'bold', label: 'B' },
  { value: 'italic', label: 'I' },
];
const numVal = ref(1);
const accordionItems = [
  { value: 'one', title: 'First section', content: 'First details' },
  { value: 'two', title: 'Second section', content: 'Second details' },
];
const stepperItems = [
  { value: 'info', label: 'Info' },
  { value: 'pay', label: 'Payment' },
  { value: 'done', label: 'Done' },
];
const pagerPage = ref(1);

async function doRefresh() {
  refreshCount.value += 1;
}

function onSend(text: string) {
  sentMessages.value.push(text);
  draft.value = '';
}

function onIndexSelect(id: string) {
  indexActive.value = id;
}
</script>

<style>
.scene-icon {
  box-sizing: border-box;
  width: 22px;
  height: 22px;
  border: 2px solid currentColor;
  border-radius: 6px;
}
</style>
