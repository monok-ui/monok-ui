import { execFileSync } from 'node:child_process';
import path from 'node:path';

/**
 * Drives the installed app on an emulator the way a finger would.
 * Usage: node android/check.mjs [component,component]
 */
const APP = 'dev.monok.probe';
const adb = path.join(process.env.ANDROID_HOME ?? '', 'platform-tools', 'adb');
const run = (...args) => execFileSync(adb, args, { maxBuffer: 64e6 }).toString();
const shell = (...args) => run('shell', ...args.map(String));
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Reading the screen takes Android two seconds, so checks share one reading until the next action. */
let seen = null;
const act = (...args) => {
  seen = null;
  shell('input', ...args);
};
const screen = () => (seen ??= read());

/** `forReaders` leaves out what Android hides from TalkBack. */
function read(forReaders = false) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const xml = run('exec-out', 'uiautomator', 'dump', ...(forReaders ? ['--compressed'] : []), '/dev/tty');
    if (!xml.includes('<node')) continue;
    return [...xml.matchAll(/<node ([^>]*)>/g)].map(([, source]) => {
      const attribute = (name) => source.match(new RegExp(`(?:^| )${name}="([^"]*)"`))?.[1] ?? '';
      const [left, top, right, bottom] = attribute('bounds').match(/\d+/g).map(Number);
      return {
        text: attribute('text'),
        name: attribute('content-desc'),
        checked: attribute('checked') === 'true',
        selected: attribute('selected') === 'true',
        x: Math.round((left + right) / 2),
        y: Math.round((top + bottom) / 2),
      };
    });
  }
  throw new Error('Android returned no screen content');
}

const shows = (text, nodes = screen()) => nodes.some((node) => node.text.includes(text) || node.name.includes(text));
const logged = (nodes = screen()) => nodes.find((node) => node.text.startsWith('log:'))?.text.slice(4);
const byName = (name, nodes = screen()) =>
  nodes.find((node) => node.name === name || node.name.startsWith(`${name},`));

async function until(what, test, timeout = 8000) {
  const end = Date.now() + timeout;
  for (;;) {
    if (test()) return;
    seen = null;
    if (Date.now() > end) throw new Error(`Expected: ${what}`);
    await pause(100);
  }
}
const tapAt = ({ x, y }) => act('tap', x, y);
async function tap(name) {
  let node;
  await until(`"${name}" on screen`, () => (node = byName(name)));
  tapAt(node);
}
const tapOutside = () => tapAt({ x: 540, y: 1900 });
const back = () => act('keyevent', 'BACK');
const type = (text) => act('text', text);
const logs = (value) => until(`log to say ${value}`, () => logged() === value);
const appears = (text) => until(`"${text}" to appear`, () => shows(text));
const leaves = (text) => until(`"${text}" to go away`, () => !shows(text));

const checks = {
  async select() {
    await tap('Fruit');
    await tap('Banana');
    await logs('select-banana');
    await leaves('Cherry');
    await tap('Fruit');
    await appears('Cherry');
    back();
    await leaves('Cherry');
    await logs('select-banana');
  },
  async combobox() {
    await tap('Search');
    await appears('Durian');
    type('ap');
    await leaves('Durian');
    await tap('Apricot');
    await logs('combo-apricot');
    await until('the keyboard to close', () => shell('dumpsys', 'input_method').includes('mInputShown=false'));
    await tap('Search');
    await appears('Durian');
  },
  async input() {
    await tap('Email');
    type('hello');
    await appears('hello');
    await tap('Clear');
    await leaves('hello');
  },
  async checkbox() {
    await tap('Accept terms');
    await logs('check-true');
    await until('a checked box', () => byName('Accept terms').checked);
  },
  async switch() {
    tapAt(screen().find((node) => node.text === 'Alerts'));
    await logs('switch-true');
    await until('the switch to be on', () => byName('Alerts').checked);
  },
  async menu() {
    await tap('Actions');
    await tap('Edit');
    await logs('menu-edit');
    await tap('Actions');
    await appears('Delete');
    tapOutside();
    await leaves('Delete');
  },
  async popover() {
    await tap('Details');
    await appears('Popover text');
    back();
    await leaves('Popover text');
    await logs('ready');
  },
  async tooltip() {
    const { x, y } = byName('Hold me');
    act('swipe', x, y, x, y, 900);
    await appears('Tooltip text');
    await leaves('Tooltip text');
  },
  async dialog() {
    await tap('Invite');
    await appears('Invite a teammate');
    await until('the page to be hidden from TalkBack', () => !logged(read(true)));
    await tap('Role');
    await appears('Editor');
    back();
    await leaves('Editor');
    await appears('Invite a teammate');
    back();
    await logs('dialog-false-back-button');
    await until('the page to be back for TalkBack', () => logged(read(true)));
  },
  async toast() {
    await tap('Toast');
    await appears('Saved it');
  },
  async tabs() {
    await tap('Two');
    await appears('Panel two');
    await until('the tab to be selected', () => byName('Two').selected);
  },
};

const wanted = process.argv[2]?.split(',') ?? Object.keys(checks);
let failed = 0;
for (const name of wanted) {
  try {
    seen = null;
    run('logcat', '-c');
    shell('am', 'start', '-S', '-W', '-n', `${APP}/.MainActivity`);
    await logs('ready');
    await checks[name]();
    const crash = run('logcat', '-d', '-s', 'AndroidRuntime:E', 'ReactNativeJS:W').match(/^.*(?:FATAL|ReactNativeJS).*$/m);
    if (crash) throw new Error(crash[0]);
    console.log(`pass  ${name}`);
  } catch (error) {
    failed++;
    console.log(`FAIL  ${name}: ${error.message}`);
  }
}
console.log(failed ? `${failed} of ${wanted.length} failed` : `${wanted.length} passed`);
process.exit(failed ? 1 : 0);
