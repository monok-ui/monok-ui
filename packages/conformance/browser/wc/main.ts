import '@monok-ui/wc/styles.css';
import '@monok-ui/wc/button/register';
import '@monok-ui/wc/checkbox/register';
import '@monok-ui/wc/switch/register';
import '@monok-ui/wc/tabs/register';
import '@monok-ui/wc/dialog/register';
import '@monok-ui/wc/tooltip/register';

/** Plain HTML, the way a page without a framework uses the elements. */
const scenes: Record<string, string> = {
  controls: `
    <form>
      <mk-wc-button><button type="submit">Send</button></mk-wc-button>
      <mk-wc-button disabled><button type="button">Off</button></mk-wc-button>
      <mk-wc-checkbox aria-label="Accept terms"><span data-part="indicator">✓</span></mk-wc-checkbox>
      <mk-wc-switch aria-label="Alerts" default-checked><span data-part="thumb"></span></mk-wc-switch>
    </form>`,
  tabs: `
    <mk-wc-tabs default-value="one">
      <div data-part="list" role="tablist" aria-label="Account">
        <button id="t1" data-part="trigger" data-value="one">One</button>
        <button id="t2" data-part="trigger" data-value="two" disabled>Two</button>
        <button id="t3" data-part="trigger" data-value="three">Three</button>
      </div>
      <div id="p1" data-part="panel" data-value="one">First panel</div>
      <div id="p2" data-part="panel" data-value="two">Second panel</div>
      <div id="p3" data-part="panel" data-value="three">Third panel</div>
    </mk-wc-tabs>`,
  dialog: `
    <div style="height: 1600px">
      <button type="button" id="open">Invite</button>
      <button type="button">Behind</button>
      <mk-wc-dialog>
        <div data-part="backdrop">
          <div data-part="content" aria-labelledby="dialog-title">
            <h2 id="dialog-title" data-scope="dialog" data-part="title">Invite a teammate</h2>
            <input aria-label="Email" />
            <button type="button" data-part="close-trigger" aria-label="Close">×</button>
          </div>
        </div>
      </mk-wc-dialog>
    </div>`,
  tooltip: `
    <div data-testid="clip" style="overflow: hidden; height: 40px">
      <mk-wc-tooltip>
        <button type="button" data-part="trigger">Copy</button>
        <div data-part="content">Copies the link</div>
      </mk-wc-tooltip>
    </div>`,
};

const params = new URLSearchParams(location.search);
const root = document.getElementById('root')!;
root.setAttribute('data-mk-design', 'solid');
root.setAttribute('data-mk-preset', 'crisp');
root.setAttribute('data-mk-mode', params.get('mode') ?? 'light');
root.style.cssText = 'background: var(--mk-solid-canvas); color: var(--mk-solid-fg-primary)';
root.innerHTML = `<section>${scenes[params.get('scene') ?? 'controls']}<output data-testid="log"></output></section>`;

const output = root.querySelector('output')!;
const log = (entry: string) => {
  output.textContent = [output.textContent, entry].filter(Boolean).join('|');
};
root.addEventListener('submit', (event) => {
  event.preventDefault();
  log('submit');
});
root.addEventListener('mk-press', () => log('press'));
root.addEventListener('mk-change', (event) => {
  const { checked, value } = (event as CustomEvent).detail;
  log(String(checked ?? value));
});
root.addEventListener('mk-open-change', (event) => {
  const { open, reason } = (event as CustomEvent).detail;
  if (reason) log(`${open}:${reason}`);
});
root.querySelector('#open')?.addEventListener('click', () => {
  (root.querySelector('mk-wc-dialog') as HTMLElement & { showModal(): void }).showModal();
});
