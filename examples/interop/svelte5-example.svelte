<script lang="ts">
  // Tier-2 Light DOM interop: zero Shadow DOM, Svelte 5 Runes own the DOM nodes
  // while @monok-ui/wc enhances ARIA, keyboard handling, and data-* state attrs.
  import { onMount } from 'svelte';

  let notifications = $state(true);
  let dialogOpen = $state(false);
  let pressCount = $state(0);
  let lastReason = $state<string | null>(null);

  const statusLabel = $derived(notifications ? 'Notifications enabled' : 'Notifications muted');

  onMount(async () => {
    // Dynamic import avoids touching customElements during SSR.
    await Promise.all([
      import('@monok-ui/wc/button/register'),
      import('@monok-ui/wc/switch/register'),
      import('@monok-ui/wc/dialog/register'),
    ]);
  });

  function handlePress() {
    pressCount += 1;
    dialogOpen = true;
  }

  function handleSwitchChange(event: Event) {
    const detail = (event as CustomEvent<{ checked: boolean }>).detail;
    notifications = detail.checked;
  }

  function handleDialogOpenChange(event: Event) {
    const detail = (event as CustomEvent<{ open: boolean; reason?: string }>).detail;
    dialogOpen = detail.open;
    lastReason = detail.reason ?? null;
  }
</script>

<!-- Ensure design-packs/sculpted-solid/dist/index.css is imported globally -->
<section class="interop-panel" data-mk-design="solid" data-mk-preset="crisp" data-mk-mode="light">
  <header>
    <h2>Svelte 5 Runes + Monok UI Light DOM</h2>
    <p>{statusLabel} · Opened {pressCount} time(s)</p>
  </header>

  <div class="interop-row">
    <mk-wc-button onmk-press={handlePress}>
      <button type="button" data-part="root" data-variant="primary" data-size="md">
        Open Dialog ({pressCount})
      </button>
    </mk-wc-button>

    <mk-wc-switch
      checked={notifications ? 'true' : 'false'}
      aria-label="Enable notifications"
      onmk-change={handleSwitchChange}
    >
      <span data-part="track" data-state={notifications ? 'checked' : 'unchecked'}>
        <span data-part="thumb" data-state={notifications ? 'checked' : 'unchecked'}></span>
      </span>
      <span data-part="label">{notifications ? 'On' : 'Off'}</span>
    </mk-wc-switch>
  </div>

  <mk-wc-dialog
    open={dialogOpen ? '' : undefined}
    close-on-backdrop="true"
    close-on-escape="true"
    onmk-open-change={handleDialogOpenChange}
  >
    <div data-part="backdrop" hidden={!dialogOpen}>
      <div data-part="content" role="dialog" aria-modal="true" aria-labelledby="sv-dialog-title">
        <h3 id="sv-dialog-title" data-part="title">Controlled by Svelte 5</h3>
        <p data-part="description">
          Svelte keeps full ownership of every child node inside this Light DOM dialog.
          {#if lastReason}
            Last closed via <strong>{lastReason}</strong>.
          {/if}
        </p>
        <button
          type="button"
          data-part="close-trigger"
          data-scope="button"
          data-variant="surface"
          data-size="sm"
        >
          Close
        </button>
      </div>
    </div>
  </mk-wc-dialog>
</section>

<style>
  .interop-panel {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 20px;
    border-radius: var(--mk-solid-radius-card);
    border: 1px solid var(--mk-solid-border);
    background: var(--mk-solid-surface);
    color: var(--mk-solid-fg-primary);
    font-family: var(--mk-solid-font-sans);
  }

  .interop-row {
    display: flex;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
  }
</style>
