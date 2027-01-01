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
    ['sculpted-solid', 'Sculpted Solid', '67 CSS · zero-blur'],
    ['editorial', 'Editorial', '57 CSS · zero-blur'],
    ['liquid-glass', 'Liquid Glass', '105 CSS · optical + fallbacks'],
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
    js.includes("packSolidSpec: '67 CSS · zero-blur'") &&
      js.includes("packSolidSpec: '67 CSS · 零模糊'") &&
      js.includes("packSolidSpec: '67 CSS · بدون تمويه'") &&
      js.includes("packEditorialSpec: '57 CSS · zero-blur'") &&
      js.includes("packEditorialSpec: '57 CSS · 零模糊'") &&
      js.includes("packEditorialSpec: '57 CSS · بدون تمويه'") &&
      js.includes("packGlassSpec: '105 CSS · optical + fallbacks'") &&
      js.includes("packGlassSpec: '105 CSS · 光学 + 降级'") &&
      js.includes("packGlassSpec: '105 CSS · بصري + بدائل'"),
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

// 5f. Verify design pack dist component counts match compare strip
for (const [packDir, expectedCount, allowHigher] of [
  ['sculpted-solid', 67, true],
  ['editorial', 57, false],
  ['liquid-glass', 105, false],
]) {
  const distPath = path.join(repoRoot, 'design-packs', packDir, 'dist');
  if (fs.existsSync(distPath)) {
    const cssFiles = fs
      .readdirSync(distPath)
      .filter((name) => name.endsWith('.css') && !['index.css', 'core.css', 'material.css', 'tokens.web.css'].includes(name));
    check(
      `design-pack ${packDir} dist component count ${allowHigher ? '>=' : '=='} ${expectedCount}`,
      allowHigher ? cssFiles.length >= expectedCount : cssFiles.length === expectedCount,
      `Found ${cssFiles.length} component CSS files`,
    );
  }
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
