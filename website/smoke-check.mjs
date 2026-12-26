import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const websiteDir = path.dirname(__filename);
const repoRoot = path.resolve(websiteDir, '..');

const errors = [];
const checks = [];

function check(label, ok, detail = '') {
  checks.push({ label, ok, detail });
  if (!ok) {
    errors.push(`${label}${detail ? `: ${detail}` : ''}`);
  }
}

// 1. Required files exist
for (const file of ['index.html', 'app.js', 'styles.css', 'README.md']) {
  const fullPath = path.join(websiteDir, file);
  check(`exists website/${file}`, fs.existsSync(fullPath), fullPath);
}

// 2. app.js passes node --check
const appJsPath = path.join(websiteDir, 'app.js');
if (fs.existsSync(appJsPath)) {
  const result = spawnSync(process.execPath, ['--check', appJsPath], {
    encoding: 'utf8',
  });
  check(
    'syntax node --check website/app.js',
    result.status === 0,
    (result.stderr || '').trim(),
  );
}

// 3. Referenced relative asset paths in index.html exist on disk
const htmlPath = path.join(websiteDir, 'index.html');
if (fs.existsSync(htmlPath)) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const attrRegex = /\b(?:href|src)="([^"]+)"/g;
  const seen = new Set();
  for (const match of html.matchAll(attrRegex)) {
    const raw = match[1];
    if (
      !raw ||
      raw.startsWith('#') ||
      raw.startsWith('http://') ||
      raw.startsWith('https://') ||
      raw.startsWith('mailto:') ||
      raw.startsWith('data:')
    ) {
      continue;
    }
    const clean = raw.split(/[?#]/)[0];
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    const resolved = path.resolve(websiteDir, clean);
    check(`asset index.html -> ${clean}`, fs.existsSync(resolved), resolved);
  }
}

// 4. Relative fetch URL in app.js exists on disk
if (fs.existsSync(appJsPath)) {
  const js = fs.readFileSync(appJsPath, 'utf8');
  const fetchConst = js.match(/const\s+REGISTRY_INDEX_URL\s*=\s*['"]([^'"]+)['"]/);
  if (fetchConst && fetchConst[1]) {
    const target = path.resolve(websiteDir, fetchConst[1]);
    check(`asset app.js -> ${fetchConst[1]}`, fs.existsSync(target), target);
  } else {
    check('asset app.js -> REGISTRY_INDEX_URL', false, 'Constant not found');
  }
}

// 5. Ensure styles.css has zero backdrop-filter, zero physical left/right box props, and forced-colors fallback
const cssPath = path.join(websiteDir, 'styles.css');
if (fs.existsSync(cssPath)) {
  const css = fs.readFileSync(cssPath, 'utf8');
  // Strip CSS comments before checking
  const uncommented = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const hasBackdropFilter = /\bbackdrop-filter\s*:/i.test(uncommented);
  check(
    'policy website/styles.css has zero backdrop-filter',
    !hasBackdropFilter,
    hasBackdropFilter ? 'Found backdrop-filter declaration' : '',
  );
  const physicalMatch = uncommented.match(/\b(?:margin|padding|border)-(?:left|right)\s*:/i);
  check(
    'policy website/styles.css uses logical margin/padding/border properties',
    !physicalMatch,
    physicalMatch ? `Found physical property "${physicalMatch[0]}"` : '',
  );
  check(
    'a11y website/styles.css includes forced-colors fallback',
    /@media\s*\(\s*forced-colors\s*:\s*active\s*\)/i.test(uncommented),
    'Missing @media (forced-colors: active) fallback block',
  );
}

// 5b. Ensure category filter pills and live stats counters exist in index.html
if (fs.existsSync(htmlPath)) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  for (const cat of ['all', 'forms', 'overlays', 'ai-agent', 'mobile', 'core-contracts']) {
    check(
      `category pill ${cat}`,
      html.includes(`data-filter="category" data-value="${cat}"`),
      `Missing category filter pill for "${cat}"`,
    );
  }
  for (const statId of ['stat-artifacts', 'stat-frameworks', 'stat-packs', 'stat-community']) {
    check(`summary stat #${statId}`, html.includes(`id="${statId}"`), `Missing #${statId}`);
  }
  // Community Templates (@community/*) quick filter toggle
  check(
    'community templates quick toggle',
    html.includes('id="community-filter-btn"') && html.includes('@community/*'),
    'Missing #community-filter-btn toggle for @community/*',
  );
  // Has Native quick filter toggle
  check(
    'has native quick toggle',
    html.includes('id="native-filter-btn"') &&
      html.includes('id="native-filter-label"') &&
      html.includes('Has Native'),
    'Missing #native-filter-btn toggle for native targets/services',
  );
  // Keyboard shortcuts modal
  check(
    'keyboard shortcuts modal',
    html.includes('id="shortcuts-modal"') &&
      html.includes('id="shortcuts-title"') &&
      html.includes('role="dialog"') &&
      html.includes('>?</kbd>') &&
      html.includes('>/</kbd>') &&
      html.includes('>Escape</kbd>'),
    'Missing #shortcuts-modal dialog listing /, ?, and Escape',
  );
  // Verification tier legend strip (Official, Curated, Verified, Community)
  check('tier legend container', html.includes('id="tier-legend"'), 'Missing #tier-legend');
  for (const tierLabel of ['Official', 'Curated', 'Verified', 'Community']) {
    check(
      `tier legend ${tierLabel}`,
      html.includes(`>${tierLabel}</span>`),
      `Missing legend badge for "${tierLabel}"`,
    );
  }
  // Empty state Reset filters button
  check(
    'empty state reset button',
    html.includes('id="empty-reset-btn"') && html.includes('Reset filters'),
    'Missing #empty-reset-btn ("Reset filters")',
  );
  // Search shortcut hint
  check('search keyboard hint', html.includes('id="search-kbd"'), 'Missing #search-kbd');
  // Maturity filter pills
  for (const maturity of ['all', 'preview', 'experimental']) {
    check(
      `maturity pill ${maturity}`,
      html.includes(`data-filter="maturity" data-value="${maturity}"`),
      `Missing maturity filter pill for "${maturity}"`,
    );
  }
  // Live Galleries link bar
  check('live galleries bar', html.includes('id="live-galleries"'), 'Missing #live-galleries');
  for (const galleryHref of [
    '../examples/flagship-app.html',
    '../examples/marketplace-catalog.html',
    '../examples/editorial-and-glass-gallery.html',
    '../examples/interop/vanilla-html-example.html',
    '../examples/interop/wizard-and-errors-demo.html',
    '../examples/interop/toolbar-meter-demo.html',
    '../examples/interop/breadcrumbs-tags-demo.html',
    '../examples/interop/reorder-and-fieldset-demo.html',
    '../examples/interop/readmore-password-demo.html',
    '../examples/interop/callout-timefield-demo.html',
    '../examples/interop/search-swatch-demo.html',
    '../examples/interop/rail-rangeslider-demo.html',
    '../examples/interop/angleslider-gridlist-demo.html',
    '../examples/interop/stopwatch-shortcut-demo.html',
    '../examples/interop/splitbutton-cooldown-demo.html',
    '../examples/interop/disclosure-inlineconfirm-demo.html',
    '../examples/interop/marquee-colorarea-demo.html',
    '../examples/interop/segment-jsontree-demo.html',
    '../examples/interop/copy-steps-demo.html',
    '../examples/interop/scrollspy-actionbar-demo.html',
    '../examples/interop/sticky-stepper-demo.html',
    '../examples/interop/filesize-chord-demo.html',
    '../examples/interop/masked-queue-demo.html',
    '../examples/interop/slug-pager-demo.html',
    '../examples/interop/csv-ratio-demo.html',
    '../examples/interop/duration-semver-demo.html',
  ]) {
    check(
      `live gallery link ${galleryHref}`,
      html.includes(`href="${galleryHref}"`),
      `Missing gallery link to "${galleryHref}"`,
    );
  }
  // Design pack compare strip (Sculpted Solid / Editorial / Liquid Glass)
  check(
    'pack compare strip container',
    html.includes('id="pack-compare-strip"'),
    'Missing #pack-compare-strip',
  );
  for (const [packId, label, spec] of [
    ['sculpted-solid', 'Sculpted Solid', '82 CSS · zero-blur'],
    ['editorial', 'Editorial', '72 CSS · zero-blur'],
    ['liquid-glass', 'Liquid Glass', '71 CSS · optical + fallbacks'],
  ]) {
    check(
      `pack compare card ${packId}`,
      html.includes(`data-pack-id="${packId}"`) &&
        html.includes(label) &&
        html.includes(spec),
      `Missing pack compare card "${packId}" (${spec})`,
    );
  }
  // Trust & scope ribbon
  check(
    'trust ribbon container',
    html.includes('id="trust-ribbon"'),
    'Missing #trust-ribbon',
  );
  for (const [trustId, label] of [
    ['mit', 'MIT'],
    ['install-scripts', '0 install scripts'],
    ['scope', 'No Charts / Rich-Text'],
    ['gates', '7 Gates PASS'],
  ]) {
    check(
      `trust ribbon item ${trustId}`,
      html.includes(`data-trust-id="${trustId}"`) && html.includes(label),
      `Missing trust ribbon item "${trustId}" (${label})`,
    );
  }
  // Live LTR / RTL direction toggle
  check(
    'RTL toggle radiogroup',
    html.includes('aria-label="Text direction"') &&
      html.includes('data-dir="ltr"') &&
      html.includes('data-dir="rtl"'),
    'Missing LTR / RTL toggle controls',
  );
  // Locale switcher (EN / 中文 / العربية)
  check(
    'locale switcher EN / 中文 / العربية',
    html.includes('id="locale-switcher"') &&
      html.includes('data-locale="en"') &&
      html.includes('data-locale="zh"') &&
      html.includes('data-locale="ar"'),
    'Missing #locale-switcher EN / 中文 / العربية controls',
  );
  // Sort selector next to search bar
  check(
    'sort selector markup and label',
    html.includes('id="sort-select"') &&
      html.includes('id="sort-label"') &&
      html.includes('for="sort-select"'),
    'Missing accessible #sort-select or #sort-label',
  );
  for (const [optId, optVal] of [
    ['sort-opt-relevance', 'relevance'],
    ['sort-opt-name', 'name'],
    ['sort-opt-targets', 'targets'],
    ['sort-opt-maturity', 'maturity'],
  ]) {
    check(
      `sort option ${optVal}`,
      html.includes(`id="${optId}" value="${optVal}"`),
      `Missing sort option #${optId} (${optVal})`,
    );
  }
  // Detail modal Copy AI Context button & Prev/Next navigation buttons
  check(
    'detail modal copy AI context button',
    html.includes('id="copy-ai-context-btn"') && html.includes('Copy AI Context'),
    'Missing #copy-ai-context-btn inside detail modal',
  );
  check(
    'detail modal prev/next navigation buttons',
    html.includes('id="detail-prev-btn"') &&
      html.includes('id="detail-next-btn"') &&
      html.includes('aria-label="Previous component"') &&
      html.includes('aria-label="Next component"'),
    'Missing #detail-prev-btn or #detail-next-btn inside detail modal',
  );
  // Shareable URL filter copy link button & Export JSON button
  check(
    'copy filter link button in result meta',
    html.includes('id="copy-filter-link-btn"') && html.includes('Copy link'),
    'Missing #copy-filter-link-btn ("Copy link")',
  );
  check(
    'export filtered json button in result meta',
    html.includes('id="export-filtered-json-btn"') && html.includes('Export JSON'),
    'Missing #export-filtered-json-btn ("Export JSON")',
  );
  // Regression guard (MUI-P-402 / MUI-P-410): in-page detail view (no blocking popup modal), utility dialogs carry data-scope="dialog", search input parts and list-group rows carry matching data-scope attributes
  check(
    'in-page #detail-view replaces popup #detail-modal',
    html.includes('id="catalog-view"') &&
      html.includes('id="detail-view"') &&
      html.includes('id="detail-preview"') &&
      !html.includes('id="detail-modal"'),
    'Expected in-page #detail-view and #detail-preview without popup #detail-modal',
  );
  for (const modalClass of ['mk-request-dialog', 'mk-shortcuts-dialog']) {
    const pattern = new RegExp(`class="${modalClass}"[\\s\\S]{0,120}data-scope="dialog"[\\s\\S]{0,60}data-part="content"`);
    check(
      `modal ${modalClass} has data-scope="dialog"`,
      pattern.test(html),
      `Missing data-scope="dialog" on .${modalClass}[data-part="content"]`,
    );
  }
  for (const [label, pattern] of [
    ['search field data-scope="input"', /class="mk-search-field"[^>]*data-scope="input"[^>]*id="search-field"/],
    ['search input data-scope="input"', /id="search-input"[\s\S]{0,60}data-scope="input"/],
    ['search clear data-scope="input"', /id="search-clear"[\s\S]{0,60}data-scope="input"/],
    ['request title data-scope="dialog"', /id="request-title"[^>]*data-scope="dialog"/],
    ['request desc data-scope="dialog"', /id="request-desc"[^>]*data-scope="dialog"/],
    ['shortcuts title data-scope="dialog"', /id="shortcuts-title"[^>]*data-scope="dialog"/],
    ['shortcuts desc data-scope="dialog"', /id="shortcuts-desc"[^>]*data-scope="dialog"/],
  ]) {
    check(`scope attr ${label}`, pattern.test(html), `Missing matching data-scope for ${label}`);
  }
  const missingRowScope = (html.match(/class="mk-(?:request|shortcut)-row"\s+data-part="row"/g) || []).length;
  check(
    'list-group rows carry data-scope="list-group"',
    missingRowScope === 0,
    `Found ${missingRowScope} row(s) missing data-scope="list-group"`,
  );
}

// 5b2. Regression guard (MUI-P-402 / MUI-P-410): in-page detail panel & utility dialogs declare opaque surface, border, and shadow directly + app.js renders card previews
if (fs.existsSync(cssPath)) {
  const css = fs.readFileSync(cssPath, 'utf8');
  const panelIdx = css.indexOf('.mk-detail-panel {');
  const panelBlock = panelIdx >= 0 ? css.slice(panelIdx, css.indexOf('}', panelIdx) + 1) : '';
  check(
    'in-page detail panel surface CSS',
    panelBlock.includes('background: var(--mk-solid-surface)') &&
      panelBlock.includes('border: 1px solid var(--mk-solid-border)'),
    'Missing opaque surface/border declarations in .mk-detail-panel',
  );
  const reqIdx = css.indexOf('.mk-request-dialog[data-part="content"]');
  const reqBlock = reqIdx >= 0 ? css.slice(reqIdx, css.indexOf('}', reqIdx) + 1) : '';
  check(
    'modal surface CSS .mk-request-dialog[data-part="content"]',
    reqBlock.includes('background: var(--mk-solid-surface)') &&
      reqBlock.includes('border: 1px solid var(--mk-solid-border)') &&
      reqBlock.includes('box-shadow: var(--mk-solid-shadow-floating)'),
    'Missing opaque surface/border/shadow declarations in .mk-request-dialog[data-part="content"]',
  );
  check(
    'section head aligns items center',
    /\.mk-section-head\s*\{[\s\S]*?align-items:\s*center/.test(css),
    '.mk-section-head should use align-items: center so action buttons do not overhang lists',
  );
}
if (fs.existsSync(appJsPath)) {
  const js = fs.readFileSync(appJsPath, 'utf8');
  check(
    'app.js disambiguates core contract implementations',
    js.includes('function isCoreContractImpl(') &&
      js.includes('function formatImplPickerLabel(') &&
      js.includes("'Core (ES2022)'"),
    'Missing core implementation disambiguation helpers in website/app.js',
  );
  check(
    'app.js scopes toast items and AI list rows',
    js.includes("'data-scope': 'toast'") && js.includes("'data-scope': 'list-group'"),
    'Missing data-scope on toast or AI metadata list-group rows in website/app.js',
  );
  // Regression guard (MUI-P-408 / MUI-P-410): inline card previews, interactive preview stage, full modal i18n, hash routing, and dynamic Fallback hiding
  check(
    'app.js renders inline card previews and interactive #detail-preview with zero innerHTML',
    js.includes('function buildCardPreview(') &&
      js.includes('function renderDetailPreview(') &&
      js.includes("'@community/ai-status-card'") &&
      js.includes("hash.startsWith('#item=')") &&
      !/\binnerHTML\b/.test(js),
    'Missing buildCardPreview/renderDetailPreview/hash routing or found forbidden innerHTML in website/app.js',
  );
  check(
    'app.js localizes detail view labels and hides empty Fallback column',
    js.includes("detailPlatformsTitle: '支持平台'") &&
      js.includes("detailBack: '返回列表'") &&
      js.includes("setAttribute('data-hide-fallback'"),
    'Missing detail view i18n strings or data-hide-fallback logic',
  );
}

// 5c. Ensure app.js uses safe DOM creation (no innerHTML / outerHTML) and supports '/' shortcut
if (fs.existsSync(appJsPath)) {
  const js = fs.readFileSync(appJsPath, 'utf8');
  const hasUnsafeDom = /\.(?:innerHTML|outerHTML)\s*=/.test(js);
  check(
    'policy website/app.js avoids innerHTML/outerHTML',
    !hasUnsafeDom,
    hasUnsafeDom ? 'Found innerHTML/outerHTML assignment' : '',
  );
  check(
    'keyboard shortcut / focuses search',
    js.includes("event.key === '/'") && js.includes('searchInput.focus()'),
    'Missing global / search focus handler',
  );
  check(
    'keyboard shortcut ? opens shortcuts modal',
    js.includes("event.key === '?'") &&
      js.includes('openModalBackdrop(shortcutsModal)') &&
      js.includes('isEditable'),
    'Missing global ? keyboard shortcuts handler',
  );
  check(
    'community filter filters @community/* items',
    js.includes('state.communityOnly') && js.includes("startsWith('@community/')"),
    'Missing @community/* quick filter logic',
  );
  check(
    'native filter matches swift/kotlin, requiresNativeRebuild, and native-service',
    js.includes('function hasNativeTarget') &&
      js.includes('state.nativeOnly') &&
      js.includes("impl.target?.framework === 'swift'") &&
      js.includes("impl.target?.framework === 'kotlin'") &&
      js.includes('impl.requiresNativeRebuild === true') &&
      js.includes("item.kind === 'native-service'") &&
      js.includes("nativeBtn.setAttribute('aria-pressed', 'false')"),
    'Missing native filter helper, state wiring, or resetAllFilters integration',
  );
  check(
    'native filter localized across EN/ZH/AR via textContent',
    js.includes("nativeToggle: 'Has Native'") &&
      js.includes("nativeToggle: '含原生实现'") &&
      js.includes("nativeToggle: 'يدعم الأصلي'") &&
      js.includes("setTextById('native-filter-label', strings.nativeToggle)"),
    'Missing localized nativeToggle strings or safe textContent update',
  );
  check(
    'Escape clears/blurs search input',
    js.includes("document.activeElement === searchInput") && js.includes('searchInput.blur()'),
    'Missing Escape clear/blur handler for search input',
  );
  check(
    'RTL toggle persists direction safely',
    js.includes('STORAGE_DIR_KEY') && js.includes('document.documentElement.dir'),
    'Missing RTL toggle persistence handler',
  );
  check(
    'locale switcher persists locale and auto-sets RTL for Arabic',
    js.includes('STORAGE_LOCALE_KEY') &&
      js.includes('LOCALE_STRINGS') &&
      js.includes("nextLocale === 'ar' ? 'rtl' : 'ltr'"),
    'Missing locale persistence or Arabic auto-RTL logic',
  );
  check(
    'ranked search sorts exact > prefix > substring matches',
    js.includes('scoreSearchMatch') && js.includes('filtered.sort('),
    'Missing ranked search sorting logic',
  );
  check(
    'copy AI context snippet builds structured fields',
    js.includes('function buildAiContextSnippet') &&
      js.includes('id:') &&
      js.includes('designPack:') &&
      js.includes('useWhen:') &&
      js.includes('avoidWhen:') &&
      js.includes('targets:') &&
      js.includes('install:'),
    'Missing structured AI context snippet builder',
  );
  check(
    'copy AI context button localized across EN/ZH/AR with toast',
    js.includes("copyAiContext: 'Copy AI Context'") &&
      js.includes("copyAiContext: '复制 AI 上下文'") &&
      js.includes("copyAiContext: 'نسخ سياق AI'") &&
      js.includes('showToast(strings.copyAiContextToast'),
    'Missing localized copy AI context strings or toast feedback',
  );
  check(
    'pack compare strip localized across EN/ZH/AR via textContent',
    js.includes("packCompareTitle: 'Design Packs'") &&
      js.includes("packCompareTitle: '设计包对比'") &&
      js.includes("packCompareTitle: 'مقارنة حزم التصميم'") &&
      js.includes("setTextById('pack-solid-spec'") &&
      js.includes("setTextById('pack-editorial-spec'") &&
      js.includes("setTextById('pack-glass-spec'"),
    'Missing localized pack compare strings or safe textContent updates',
  );
  check(
    'sort selector wired in state.sort, renderCatalog, and resetAllFilters',
    js.includes("sort: 'relevance'") &&
      js.includes("state.sort === 'name'") &&
      js.includes("state.sort === 'targets'") &&
      js.includes("state.sort === 'maturity'") &&
      js.includes('function getTargetCount') &&
      js.includes('function getMaturityRank') &&
      js.includes("sortSelect.value = 'relevance'") &&
      js.includes("state.sort !== 'relevance'"),
    'Missing sort selector state wiring or resetAllFilters integration',
  );
  check(
    'sort selector localized across EN/ZH/AR via textContent',
    js.includes("sortLabel: 'Sort'") &&
      js.includes("sortLabel: '排序'") &&
      js.includes("sortLabel: 'الترتيب'") &&
      js.includes("sortRelevance: 'Relevance'") &&
      js.includes("sortName: 'Name A–Z'") &&
      js.includes("sortTargets: 'Most Targets'") &&
      js.includes("sortMaturity: 'Maturity'") &&
      js.includes("setTextById('sort-label', strings.sortLabel)") &&
      js.includes("setTextById('sort-opt-relevance', strings.sortRelevance)") &&
      js.includes("setTextById('sort-opt-name', strings.sortName)") &&
      js.includes("setTextById('sort-opt-targets', strings.sortTargets)") &&
      js.includes("setTextById('sort-opt-maturity', strings.sortMaturity)"),
    'Missing localized sort strings or safe textContent updates',
  );
  check(
    'pack compare live specs synced to 82 / 72 / 71 in app.js',
    js.includes("packSolidSpec: '82 CSS · zero-blur'") &&
      js.includes("packSolidSpec: '82 CSS · 零模糊'") &&
      js.includes("packSolidSpec: '82 CSS · بدون تمويه'") &&
      js.includes("packEditorialSpec: '72 CSS · zero-blur'") &&
      js.includes("packEditorialSpec: '72 CSS · 零模糊'") &&
      js.includes("packEditorialSpec: '72 CSS · بدون تمويه'") &&
      js.includes("packGlassSpec: '71 CSS · optical + fallbacks'") &&
      js.includes("packGlassSpec: '71 CSS · 光学 + 降级'") &&
      js.includes("packGlassSpec: '71 CSS · بصري + بدائل'"),
    'Missing synced 82/72/71 design-pack spec strings in app.js',
  );
  check(
    'detail modal accessible Tab/Shift+Tab focus trap and focus restore in app.js',
    js.includes('function getFocusableElements(') &&
      js.includes('function trapFocusInModal(') &&
      js.includes("event.key === 'Tab'") &&
      js.includes('event.shiftKey') &&
      js.includes('last.focus()') &&
      js.includes('first.focus()') &&
      js.includes('trapFocusInModal(activeModal, event)') &&
      js.includes('state.lastFocused.focus()'),
    'Missing accessible Tab/Shift+Tab focus trap or focus restoration inside #detail-modal',
  );
  check(
    'detail modal prev/next keyboard cycling and RTL-aware EN/ZH/AR labels in app.js',
    js.includes('function navigateDetailModal(') &&
      js.includes('function syncDetailNavButtons()') &&
      js.includes("event.key === 'ArrowLeft' || event.key === 'ArrowRight'") &&
      js.includes('if (isEditable) return;') &&
      js.includes('if (event.isComposing) return;') &&
      js.includes("detailPrev: 'Prev'") &&
      js.includes("detailPrev: '上一个'") &&
      js.includes("detailPrev: 'السابق'") &&
      js.includes("detailNext: 'Next'") &&
      js.includes("detailNext: '下一个'") &&
      js.includes("detailNext: 'التالي'") &&
      js.includes("document.getElementById('detail-prev-btn')") &&
      js.includes("document.getElementById('detail-next-btn')"),
    'Missing detail modal prev/next navigation, keyboard cycling, or RTL/i18n wiring in app.js',
  );
  check(
    'URL filter hydration and replaceState sync wrapped in try/catch',
    js.includes('function hydrateFiltersFromUrl()') &&
      js.includes('function syncFiltersToUrl()') &&
      js.includes('new URLSearchParams(') &&
      js.includes('window.history.replaceState(') &&
      js.includes("params.set('q'") &&
      js.includes("params.set('fw'") &&
      js.includes("params.set('pack'") &&
      js.includes("params.set('tier'") &&
      js.includes("params.set('sort'") &&
      js.includes("params.set('community'") &&
      js.includes("params.set('native'"),
    'Missing URLSearchParams filter hydration or replaceState sync',
  );
  check(
    'copy filter link button localized across EN/ZH/AR via textContent',
    js.includes("copyLink: 'Copy link'") &&
      js.includes("copyLink: '复制链接'") &&
      js.includes("copyLink: 'نسخ الرابط'") &&
      js.includes("setTextById('copy-filter-link-btn', strings.copyLink)") &&
      js.includes('async function copyFilterLink()'),
    'Missing localized copyLink strings or safe textContent update',
  );
  check(
    'export filtered json uses Blob + createObjectURL + revokeObjectURL safely',
    js.includes('function exportFilteredJson()') &&
      js.includes('new Blob([json]') &&
      js.includes('URL.createObjectURL(blob)') &&
      js.includes('URL.revokeObjectURL(url)') &&
      js.includes('anchor.download') &&
      js.includes('anchor.click()') &&
      js.includes("getElementById('export-filtered-json-btn')"),
    'Missing safe Blob JSON export download handler or revokeObjectURL cleanup',
  );
  check(
    'export filtered json button localized across EN/ZH/AR via textContent',
    js.includes("exportJson: 'Export JSON'") &&
      js.includes("exportJson: '导出 JSON'") &&
      js.includes("exportJson: 'تصدير JSON'") &&
      js.includes("setTextById('export-filtered-json-btn', strings.exportJson)"),
    'Missing localized exportJson strings or safe textContent update',
  );
  check(
    'trust ribbon localized across EN/ZH/AR via textContent',
    js.includes("trustScriptsLabel: '0 install scripts'") &&
      js.includes("trustScriptsLabel: '0 安装脚本'") &&
      js.includes("trustScriptsLabel: '0 سكربتات تثبيت'") &&
      js.includes("trustGatesLabel: '7 Gates PASS'") &&
      js.includes("trustGatesLabel: '7 项门禁通过'") &&
      js.includes("trustGatesLabel: 'اجتياز 7 بوابات'") &&
      js.includes("setTextById('trust-mit-label'") &&
      js.includes("setTextById('trust-scripts-label'") &&
      js.includes("setTextById('trust-scope-label'") &&
      js.includes("setTextById('trust-gates-label'"),
    'Missing localized trust ribbon strings or safe textContent updates',
  );
}

// 5d. Validate examples/editorial-and-glass-gallery.html stylesheets resolve on disk
const galleryPath = path.join(repoRoot, 'examples', 'editorial-and-glass-gallery.html');
if (fs.existsSync(galleryPath)) {
  const galleryHtml = fs.readFileSync(galleryPath, 'utf8');
  const linkRegex = /<link\s+[^>]*href="([^"]+)"/g;
  const galleryDir = path.dirname(galleryPath);
  for (const match of galleryHtml.matchAll(linkRegex)) {
    const href = match[1];
    if (!href || href.startsWith('http://') || href.startsWith('https://')) continue;
    const resolved = path.resolve(galleryDir, href);
    check(`asset gallery -> ${href}`, fs.existsSync(resolved), resolved);
  }
}

// 5e. Validate examples/interop HTML demos asset & module imports resolve (and zero backdrop-filter)
for (const interopFile of [
  'vanilla-html-example.html',
  'wizard-and-errors-demo.html',
  'toolbar-meter-demo.html',
  'breadcrumbs-tags-demo.html',
  'reorder-and-fieldset-demo.html',
  'readmore-password-demo.html',
  'callout-timefield-demo.html',
  'search-swatch-demo.html',
  'rail-rangeslider-demo.html',
  'angleslider-gridlist-demo.html',
  'stopwatch-shortcut-demo.html',
  'splitbutton-cooldown-demo.html',
  'disclosure-inlineconfirm-demo.html',
  'marquee-colorarea-demo.html',
  'segment-jsontree-demo.html',
  'copy-steps-demo.html',
  'scrollspy-actionbar-demo.html',
  'sticky-stepper-demo.html',
  'filesize-chord-demo.html',
  'masked-queue-demo.html',
  'slug-pager-demo.html',
  'csv-ratio-demo.html',
  'duration-semver-demo.html',
]) {
  const interopPath = path.join(repoRoot, 'examples', 'interop', interopFile);
  check(`exists examples/interop/${interopFile}`, fs.existsSync(interopPath), interopPath);
  if (fs.existsSync(interopPath)) {
    const interopHtml = fs.readFileSync(interopPath, 'utf8');
    const interopDir = path.dirname(interopPath);
    for (const match of interopHtml.matchAll(/<link\s+[^>]*href="([^"]+)"/g)) {
      const href = match[1];
      if (!href || href.startsWith('http://') || href.startsWith('https://')) continue;
      const resolved = path.resolve(interopDir, href);
      check(`asset ${interopFile} -> ${href}`, fs.existsSync(resolved), resolved);
    }
    for (const match of interopHtml.matchAll(/import\s+['"]([^'"]+)['"]/g)) {
      const spec = match[1];
      if (!spec || !spec.startsWith('.')) continue;
      const resolved = path.resolve(interopDir, spec);
      check(`module ${interopFile} -> ${spec}`, fs.existsSync(resolved), resolved);
    }
    if (
      interopFile === 'wizard-and-errors-demo.html' ||
      interopFile === 'toolbar-meter-demo.html' ||
      interopFile === 'breadcrumbs-tags-demo.html' ||
      interopFile === 'reorder-and-fieldset-demo.html' ||
      interopFile === 'readmore-password-demo.html' ||
      interopFile === 'callout-timefield-demo.html' ||
      interopFile === 'search-swatch-demo.html' ||
      interopFile === 'rail-rangeslider-demo.html' ||
      interopFile === 'angleslider-gridlist-demo.html' ||
      interopFile === 'stopwatch-shortcut-demo.html' ||
      interopFile === 'splitbutton-cooldown-demo.html' ||
      interopFile === 'disclosure-inlineconfirm-demo.html' ||
      interopFile === 'marquee-colorarea-demo.html' ||
      interopFile === 'segment-jsontree-demo.html' ||
      interopFile === 'copy-steps-demo.html' ||
      interopFile === 'scrollspy-actionbar-demo.html' ||
      interopFile === 'sticky-stepper-demo.html' ||
      interopFile === 'filesize-chord-demo.html' ||
      interopFile === 'masked-queue-demo.html' ||
      interopFile === 'slug-pager-demo.html' ||
      interopFile === 'csv-ratio-demo.html' ||
      interopFile === 'duration-semver-demo.html'
    ) {
      const styleBlocks = [...interopHtml.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)]
        .map((m) => m[1])
        .join('\n')
        .replace(/\/\*[\s\S]*?\*\//g, '');
      const hasBackdrop = /\bbackdrop-filter\s*:/i.test(styleBlocks);
      check(
        `policy ${interopFile} has zero backdrop-filter`,
        !hasBackdrop,
        hasBackdrop ? 'Found backdrop-filter declaration in style block' : '',
      );
      if (
        interopFile === 'breadcrumbs-tags-demo.html' ||
        interopFile === 'reorder-and-fieldset-demo.html' ||
        interopFile === 'readmore-password-demo.html' ||
        interopFile === 'callout-timefield-demo.html' ||
        interopFile === 'search-swatch-demo.html' ||
        interopFile === 'rail-rangeslider-demo.html' ||
        interopFile === 'angleslider-gridlist-demo.html' ||
        interopFile === 'stopwatch-shortcut-demo.html' ||
        interopFile === 'splitbutton-cooldown-demo.html' ||
        interopFile === 'disclosure-inlineconfirm-demo.html' ||
        interopFile === 'marquee-colorarea-demo.html' ||
        interopFile === 'segment-jsontree-demo.html' ||
        interopFile === 'copy-steps-demo.html' ||
        interopFile === 'scrollspy-actionbar-demo.html' ||
        interopFile === 'sticky-stepper-demo.html' ||
        interopFile === 'filesize-chord-demo.html' ||
        interopFile === 'masked-queue-demo.html' ||
        interopFile === 'slug-pager-demo.html' ||
        interopFile === 'csv-ratio-demo.html' ||
        interopFile === 'duration-semver-demo.html'
      ) {
        const physicalMatch = styleBlocks.match(/\b(?:margin|padding|border)-(?:left|right)\s*:/i);
        check(
          `policy ${interopFile} uses logical CSS`,
          !physicalMatch,
          physicalMatch ? `Found physical property "${physicalMatch[0]}"` : '',
        );
        check(
          `a11y ${interopFile} includes forced-colors fallback`,
          /@media\s*\(\s*forced-colors\s*:\s*active\s*\)/i.test(styleBlocks),
          'Missing @media (forced-colors: active) block',
        );
      }
      if (
        interopFile === 'reorder-and-fieldset-demo.html' ||
        interopFile === 'readmore-password-demo.html' ||
        interopFile === 'callout-timefield-demo.html' ||
        interopFile === 'search-swatch-demo.html' ||
        interopFile === 'rail-rangeslider-demo.html' ||
        interopFile === 'angleslider-gridlist-demo.html' ||
        interopFile === 'stopwatch-shortcut-demo.html' ||
        interopFile === 'splitbutton-cooldown-demo.html' ||
        interopFile === 'disclosure-inlineconfirm-demo.html' ||
        interopFile === 'marquee-colorarea-demo.html' ||
        interopFile === 'segment-jsontree-demo.html' ||
        interopFile === 'copy-steps-demo.html' ||
        interopFile === 'scrollspy-actionbar-demo.html' ||
        interopFile === 'sticky-stepper-demo.html' ||
        interopFile === 'filesize-chord-demo.html' ||
        interopFile === 'masked-queue-demo.html' ||
        interopFile === 'slug-pager-demo.html' ||
        interopFile === 'csv-ratio-demo.html' ||
        interopFile === 'duration-semver-demo.html'
      ) {
        const hasUnsafeDom = /\.(?:innerHTML|outerHTML)\s*=/.test(interopHtml);
        check(
          `policy ${interopFile} avoids innerHTML/outerHTML`,
          !hasUnsafeDom,
          hasUnsafeDom ? 'Found innerHTML/outerHTML assignment' : '',
        );
      }
    }
  }
}

// 5f. Verify design pack dist component counts match compare strip
for (const [packDir, expectedCount, allowHigher] of [
  ['sculpted-solid', 82, true],
  ['editorial', 72, false],
  ['liquid-glass', 71, false],
]) {
  const distPath = path.join(repoRoot, 'design-packs', packDir, 'dist');
  if (fs.existsSync(distPath)) {
    const cssFiles = fs
      .readdirSync(distPath)
      .filter((name) => name.endsWith('.css') && name !== 'index.css' && name !== 'tokens.web.css');
    check(
      `design-pack ${packDir} dist component count ${allowHigher ? '>=' : '=='} ${expectedCount}`,
      allowHigher ? cssFiles.length >= expectedCount : cssFiles.length === expectedCount,
      `Found ${cssFiles.length} component CSS files`,
    );
  }
}

// 5g. Verify Wave 33 WC, MP, SFC, and design-pack deliverables on disk
for (const relPath of [
  'packages/wc/dist/callout.js',
  'packages/wc/dist/callout-register.js',
  'packages/wc/dist/time-field.js',
  'packages/wc/dist/time-field-register.js',
  'packages/mp/dist/callout.js',
  'packages/mp/dist/time-field.js',
  'packages/mp/sfc/mk-callout.vue',
  'packages/mp/sfc/mk-data-list.vue',
  'packages/mp/sfc/mk-time-field.vue',
  'packages/mp/sfc/mk-changelog-entry.vue',
  'design-packs/editorial/dist/callout.css',
  'design-packs/editorial/dist/time-field.css',
  'design-packs/liquid-glass/dist/callout.css',
  'design-packs/liquid-glass/dist/time-field.css',
  'packages/wc/dist/search-field.js',
  'packages/wc/dist/search-field-register.js',
  'packages/wc/dist/color-swatch-picker.js',
  'packages/wc/dist/color-swatch-picker-register.js',
  'packages/mp/dist/search-field.js',
  'packages/mp/dist/color-swatch.js',
  'packages/mp/sfc/mk-search-field.vue',
  'packages/mp/sfc/mk-color-swatch-picker.vue',
  'packages/mp/sfc/mk-navigation-rail.vue',
  'packages/mp/sfc/mk-shortcuts-card.vue',
  'design-packs/editorial/dist/search-field.css',
  'design-packs/editorial/dist/color-swatch-picker.css',
  'design-packs/liquid-glass/dist/search-field.css',
  'design-packs/liquid-glass/dist/color-swatch-picker.css',
  'packages/wc/dist/navigation-rail.js',
  'packages/wc/dist/navigation-rail-register.js',
  'packages/wc/dist/range-slider.js',
  'packages/wc/dist/range-slider-register.js',
  'packages/mp/dist/navigation-rail.js',
  'packages/mp/dist/range-slider.js',
  'packages/mp/sfc/mk-release-banner.vue',
  'packages/mp/sfc/mk-pricing-tier.vue',
  'packages/mp/sfc/mk-range-slider.vue',
  'packages/mp/sfc/mk-progress-circle.vue',
  'design-packs/editorial/dist/navigation-rail.css',
  'design-packs/editorial/dist/range-slider.css',
  'design-packs/liquid-glass/dist/navigation-rail.css',
  'design-packs/liquid-glass/dist/range-slider.css',
  'packages/wc/dist/angle-slider.js',
  'packages/wc/dist/angle-slider-register.js',
  'packages/wc/dist/grid-list.js',
  'packages/wc/dist/grid-list-register.js',
  'packages/mp/dist/angle-slider.js',
  'packages/mp/dist/grid-list.js',
  'packages/mp/sfc/mk-angle-slider.vue',
  'packages/mp/sfc/mk-grid-list.vue',
  'packages/mp/sfc/mk-api-key-row.vue',
  'packages/mp/sfc/mk-offline-banner.vue',
  'design-packs/editorial/dist/angle-slider.css',
  'design-packs/editorial/dist/grid-list.css',
  'design-packs/liquid-glass/dist/angle-slider.css',
  'design-packs/liquid-glass/dist/grid-list.css',
  'packages/wc/dist/stopwatch.js',
  'packages/wc/dist/stopwatch-register.js',
  'packages/wc/dist/shortcut-recorder.js',
  'packages/wc/dist/shortcut-recorder-register.js',
  'packages/mp/dist/stopwatch.js',
  'packages/mp/dist/shortcut-recorder.js',
  'packages/mp/sfc/mk-stopwatch.vue',
  'packages/mp/sfc/mk-shortcut-recorder.vue',
  'packages/mp/sfc/mk-webhook-delivery-row.vue',
  'packages/mp/sfc/mk-env-var-row.vue',
  'design-packs/editorial/dist/stopwatch.css',
  'design-packs/editorial/dist/shortcut-recorder.css',
  'design-packs/liquid-glass/dist/stopwatch.css',
  'design-packs/liquid-glass/dist/shortcut-recorder.css',
  'packages/wc/dist/split-button.js',
  'packages/wc/dist/split-button-register.js',
  'packages/wc/dist/countdown-button.js',
  'packages/wc/dist/countdown-button-register.js',
  'packages/mp/dist/split-button.js',
  'packages/mp/dist/countdown-button.js',
  'packages/mp/sfc/mk-split-button.vue',
  'packages/mp/sfc/mk-countdown-button.vue',
  'packages/mp/sfc/mk-status-incident-card.vue',
  'packages/mp/sfc/mk-usage-quota-bar.vue',
  'design-packs/editorial/dist/split-button.css',
  'design-packs/editorial/dist/countdown-button.css',
  'design-packs/liquid-glass/dist/split-button.css',
  'design-packs/liquid-glass/dist/countdown-button.css',
  'packages/wc/dist/disclosure-group.js',
  'packages/wc/dist/disclosure-group-register.js',
  'packages/wc/dist/inline-confirm.js',
  'packages/wc/dist/inline-confirm-register.js',
  'packages/mp/dist/disclosure-group.js',
  'packages/mp/dist/inline-confirm.js',
  'packages/mp/sfc/mk-disclosure-group.vue',
  'packages/mp/sfc/mk-inline-confirm.vue',
  'packages/mp/sfc/mk-feature-flag-row.vue',
  'packages/mp/sfc/mk-audit-log-entry.vue',
  'design-packs/editorial/dist/disclosure-group.css',
  'design-packs/editorial/dist/inline-confirm.css',
  'design-packs/liquid-glass/dist/disclosure-group.css',
  'design-packs/liquid-glass/dist/inline-confirm.css',
  'packages/wc/dist/marquee.js',
  'packages/wc/dist/marquee-register.js',
  'packages/wc/dist/color-area.js',
  'packages/wc/dist/color-area-register.js',
  'packages/mp/dist/marquee.js',
  'packages/mp/dist/color-area.js',
  'packages/mp/sfc/mk-marquee.vue',
  'packages/mp/sfc/mk-color-area.vue',
  'packages/mp/sfc/mk-member-invite-row.vue',
  'packages/mp/sfc/mk-session-device-row.vue',
  'design-packs/editorial/dist/marquee.css',
  'design-packs/editorial/dist/color-area.css',
  'design-packs/liquid-glass/dist/marquee.css',
  'design-packs/liquid-glass/dist/color-area.css',
  'packages/wc/dist/segment-group.js',
  'packages/wc/dist/segment-group-register.js',
  'packages/wc/dist/json-tree.js',
  'packages/wc/dist/json-tree-register.js',
  'packages/mp/dist/segment-group.js',
  'packages/mp/dist/json-tree.js',
  'packages/mp/sfc/mk-segment-group.vue',
  'packages/mp/sfc/mk-json-tree.vue',
  'packages/mp/sfc/mk-dns-record-row.vue',
  'packages/mp/sfc/mk-invoice-line-item.vue',
  'design-packs/editorial/dist/segment-group.css',
  'design-packs/editorial/dist/json-tree.css',
  'design-packs/liquid-glass/dist/segment-group.css',
  'design-packs/liquid-glass/dist/json-tree.css',
  'packages/wc/dist/copy-feedback.js',
  'packages/wc/dist/copy-feedback-register.js',
  'packages/wc/dist/steps-progress.js',
  'packages/wc/dist/steps-progress-register.js',
  'packages/mp/dist/copy-feedback.js',
  'packages/mp/dist/steps-progress.js',
  'packages/mp/sfc/mk-copy-feedback.vue',
  'packages/mp/sfc/mk-steps-progress.vue',
  'packages/mp/sfc/mk-deployment-row.vue',
  'packages/mp/sfc/mk-quota-banner.vue',
  'design-packs/editorial/dist/copy-feedback.css',
  'design-packs/editorial/dist/steps-progress.css',
  'design-packs/liquid-glass/dist/copy-feedback.css',
  'design-packs/liquid-glass/dist/steps-progress.css',
  'packages/wc/dist/scroll-spy.js',
  'packages/wc/dist/scroll-spy-register.js',
  'packages/wc/dist/action-bar.js',
  'packages/wc/dist/action-bar-register.js',
  'packages/mp/dist/scroll-spy.js',
  'packages/mp/dist/action-bar.js',
  'packages/mp/sfc/mk-scroll-spy.vue',
  'packages/mp/sfc/mk-action-bar.vue',
  'packages/mp/sfc/mk-webhook-secret-card.vue',
  'packages/mp/sfc/mk-release-note-card.vue',
  'design-packs/editorial/dist/scroll-spy.css',
  'design-packs/editorial/dist/action-bar.css',
  'design-packs/liquid-glass/dist/scroll-spy.css',
  'design-packs/liquid-glass/dist/action-bar.css',
  'packages/wc/dist/sticky-header.js',
  'packages/wc/dist/sticky-header-register.js',
  'packages/wc/dist/stepper-nav.js',
  'packages/wc/dist/stepper-nav-register.js',
  'packages/mp/dist/sticky-header.js',
  'packages/mp/dist/batch-select.js',
  'packages/mp/sfc/mk-sticky-header.vue',
  'packages/mp/sfc/mk-stepper-nav.vue',
  'packages/mp/sfc/mk-pricing-comparison-row.vue',
  'packages/mp/sfc/mk-incident-timeline-row.vue',
  'design-packs/editorial/dist/sticky-header.css',
  'design-packs/editorial/dist/stepper-nav.css',
  'design-packs/liquid-glass/dist/sticky-header.css',
  'design-packs/liquid-glass/dist/stepper-nav.css',
  'packages/wc/dist/file-size.js',
  'packages/wc/dist/file-size-register.js',
  'packages/wc/dist/shortcut-chord.js',
  'packages/wc/dist/shortcut-chord-register.js',
  'packages/mp/dist/byte-format.js',
  'packages/mp/dist/text-truncate.js',
  'packages/mp/sfc/mk-file-size.vue',
  'packages/mp/sfc/mk-shortcut-chord.vue',
  'packages/mp/sfc/mk-sla-uptime-strip.vue',
  'packages/mp/sfc/mk-maintenance-banner.vue',
  'design-packs/editorial/dist/file-size.css',
  'design-packs/editorial/dist/shortcut-chord.css',
  'design-packs/liquid-glass/dist/file-size.css',
  'design-packs/liquid-glass/dist/shortcut-chord.css',
  'packages/wc/dist/masked-value.js',
  'packages/wc/dist/masked-value-register.js',
  'packages/wc/dist/queue-status.js',
  'packages/wc/dist/queue-status-register.js',
  'packages/mp/dist/privacy-mask.js',
  'packages/mp/dist/step-queue.js',
  'packages/mp/sfc/mk-masked-value.vue',
  'packages/mp/sfc/mk-queue-status.vue',
  'packages/mp/sfc/mk-rollback-banner.vue',
  'packages/mp/sfc/mk-billing-cycle-card.vue',
  'design-packs/editorial/dist/masked-value.css',
  'design-packs/editorial/dist/queue-status.css',
  'design-packs/liquid-glass/dist/masked-value.css',
  'design-packs/liquid-glass/dist/queue-status.css',
  'packages/wc/dist/slug-preview.js',
  'packages/wc/dist/slug-preview-register.js',
  'packages/wc/dist/page-slice.js',
  'packages/wc/dist/page-slice-register.js',
  'packages/mp/dist/slug-utils.js',
  'packages/mp/dist/chunk-pager.js',
  'packages/mp/sfc/mk-slug-preview.vue',
  'packages/mp/sfc/mk-page-slice.vue',
  'packages/mp/sfc/mk-api-rate-limit-card.vue',
  'packages/mp/sfc/mk-team-seat-meter.vue',
  'design-packs/editorial/dist/slug-preview.css',
  'design-packs/editorial/dist/page-slice.css',
  'design-packs/liquid-glass/dist/slug-preview.css',
  'design-packs/liquid-glass/dist/page-slice.css',
  'packages/wc/dist/csv-preview.js',
  'packages/wc/dist/csv-preview-register.js',
  'packages/wc/dist/quota-ratio.js',
  'packages/wc/dist/quota-ratio-register.js',
  'packages/mp/dist/csv-safe.js',
  'packages/mp/dist/ratio-clamp.js',
  'packages/mp/sfc/mk-csv-preview.vue',
  'packages/mp/sfc/mk-quota-ratio.vue',
  'packages/mp/sfc/mk-audit-export-card.vue',
  'packages/mp/sfc/mk-ci-build-row.vue',
  'design-packs/editorial/dist/csv-preview.css',
  'design-packs/editorial/dist/quota-ratio.css',
  'design-packs/liquid-glass/dist/csv-preview.css',
  'design-packs/liquid-glass/dist/quota-ratio.css',
  'packages/wc/dist/duration-badge.js',
  'packages/wc/dist/duration-badge-register.js',
  'packages/wc/dist/version-badge.js',
  'packages/wc/dist/version-badge-register.js',
  'packages/mp/dist/duration-format.js',
  'packages/mp/dist/semver-2.js',
  'packages/mp/sfc/mk-duration-badge.vue',
  'packages/mp/sfc/mk-version-badge.vue',
  'packages/mp/sfc/mk-secret-rotation-row.vue',
  'packages/mp/sfc/mk-domain-verify-card.vue',
  'design-packs/editorial/dist/duration-badge.css',
  'design-packs/editorial/dist/version-badge.css',
  'design-packs/liquid-glass/dist/duration-badge.css',
  'design-packs/liquid-glass/dist/version-badge.css',
]) {
  const full = path.join(repoRoot, relPath);
  check(`artifact ${relPath}`, fs.existsSync(full), full);
}

// 5h. Verify Wave 50 counts & zero-DOM invariants across all 51 mp modules
const mpSrcDir = path.join(repoRoot, 'packages', 'mp', 'src');
if (fs.existsSync(mpSrcDir)) {
  const mpSrcFiles = fs
    .readdirSync(mpSrcDir)
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
  for (const file of mpSrcFiles) {
    const full = path.join(mpSrcDir, file);
    if (fs.existsSync(full)) {
      const stripped = fs
        .readFileSync(full, 'utf8')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/[^\n]*/g, '');
      const domHit = stripped.match(/(?<!\.)\b(?:window|document|HTMLElement)\b/);
      check(
        `zero-DOM packages/mp/src/${file}`,
        !domHit,
        domHit ? `Found forbidden global "${domHit[0]}"` : '',
      );
    }
  }
  check('mp src module count == 67', mpSrcFiles.length === 67, `Found ${mpSrcFiles.length}`);
}

const mpSfcDir = path.join(repoRoot, 'packages', 'mp', 'sfc');
if (fs.existsSync(mpSfcDir)) {
  const sfcCount = fs.readdirSync(mpSfcDir).filter((f) => f.endsWith('.vue')).length;
  check('mp easycom SFC count == 168', sfcCount === 168, `Found ${sfcCount}`);
}

const wcSrcDir = path.join(repoRoot, 'packages', 'wc', 'src');
if (fs.existsSync(wcSrcDir)) {
  const wcRegisterCount = fs
    .readdirSync(wcSrcDir)
    .filter((f) => f.endsWith('-register.ts')).length;
  check('wc Light DOM element count == 90', wcRegisterCount === 90, `Found ${wcRegisterCount}`);
}

// 6. Validate ../registry/index.json and manifest references
const registryPath = path.join(repoRoot, 'registry', 'index.json');
if (fs.existsSync(registryPath)) {
  try {
    const data = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
    const validItems = Array.isArray(data.items) && data.items.length > 0;
    check('registry/index.json has items', validItems, `count=${data.items?.length ?? 0}`);
    if (validItems) {
      for (const item of data.items) {
        if (item.manifestPath) {
          const manifestAbs = path.join(repoRoot, 'registry', item.manifestPath);
          check(
            `manifest ${item.id}`,
            fs.existsSync(manifestAbs),
            manifestAbs,
          );
        }
      }
    }
  } catch (err) {
    check('registry/index.json valid JSON', false, err instanceof Error ? err.message : String(err));
  }
} else {
  check('exists registry/index.json', false, registryPath);
}

for (const c of checks) {
  console.log(`${c.ok ? 'PASS' : 'FAIL'}  ${c.label}${!c.ok && c.detail ? ` (${c.detail})` : ''}`);
}

if (errors.length > 0) {
  console.error(`\nSmoke check failed with ${errors.length} error(s).`);
  process.exit(1);
}

console.log(`\nSmoke check passed (${checks.length} checks).`);
