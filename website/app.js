const REGISTRY_INDEX_URL = '../registry/index.json';
const STORAGE_PRESET_KEY = 'monok-marketplace-preset';
const STORAGE_MODE_KEY = 'monok-marketplace-mode';
const STORAGE_DIR_KEY = 'monok-marketplace-dir';
const STORAGE_LOCALE_KEY = 'monok-marketplace-locale';

const LOCALE_STRINGS = {
  en: {
    langAttr: 'en',
    skipLink: 'Skip to components',
    heroTitle: 'Open Component Marketplace',
    heroLead:
      'Cross-platform UI primitives, AI/Agent components, and native services built on zero-DOM behavior contracts. Browse the sparse target matrix, inspect AI guidance, and install only the platforms you ship.',
    statArtifacts: 'Artifacts',
    statFrameworks: 'Frameworks',
    statPacks: 'Design Packs',
    statCommunity: 'Community',
    communityToggle: 'Community Templates',
    nativeToggle: 'Has Native',
    liveGalleries: 'Live Galleries',
    searchLabel: 'Search components',
    searchPlaceholder: 'Search components, IDs, use cases, frameworks...',
    searchClear: 'Clear',
    sortLabel: 'Sort',
    sortRelevance: 'Relevance',
    sortName: 'Name A–Z',
    sortTargets: 'Most Targets',
    sortMaturity: 'Maturity',
    catLabel: 'Category',
    fwLabel: 'Framework',
    packLabel: 'Design Pack',
    tierLabel: 'Tier',
    maturityLabel: 'Maturity',
    tierLegendTitle: 'Verification tiers',
    resetFilters: 'Reset filters',
    shortcutsBtn: 'Shortcuts',
    shortcutsTitle: 'Keyboard Shortcuts',
    shortcutsDesc: 'Quick keys for navigating the Monok UI marketplace catalog.',
    requestCta: 'Request Component',
    requestTitle: 'Request on GitHub',
    emptyTitle: 'No matching components',
    emptyDesc:
      'Try clearing a filter, searching another keyword, or requesting a new component on GitHub.',
    copyAiContext: 'Copy AI Context',
    copyAiContextDone: 'Copied',
    copyAiContextToast: 'AI context snippet copied to clipboard',
    copyAiContextError: 'Could not copy AI context snippet',
    detailPrev: 'Prev',
    detailNext: 'Next',
    detailPrevAria: 'Previous component',
    detailNextAria: 'Next component',
    copyLink: 'Copy link',
    copyLinkDone: 'Copied',
    copyLinkToast: 'Filter link copied to clipboard',
    copyLinkError: 'Could not copy filter link',
    exportJson: 'Export JSON',
    exportJsonDone: 'Exported',
    exportJsonToast: (n) => `Exported ${n} filtered item(s) as JSON`,
    exportJsonError: 'Could not export filtered JSON',
    packCompareTitle: 'Design Packs',
    packCompareSub: 'Isolated CSS token layers — mix safely on one page',
    packSolidName: 'Sculpted Solid',
    packSolidSpec: '82 CSS · zero-blur',
    packSolidDesc:
      'Tactile zero-blur surfaces with inset top highlights and Crisp / Matte / Warm color themes.',
    packEditorialName: 'Editorial',
    packEditorialSpec: '72 CSS · zero-blur',
    packEditorialDesc:
      'Ink & serif hairlines, zero corner radii, and calm editorial motion with zero blur.',
    packGlassName: 'Liquid Glass',
    packGlassSpec: '71 CSS · optical + fallbacks',
    packGlassDesc:
      'Optional specular lens surfaces with reduced-transparency, no-supports, and forced-colors fallbacks.',
    detailPreviewTitle: 'Live Preview',
    detailPreviewHint: 'Interactive sandbox',
    detailBack: 'Back to catalog',
    detailInstallTitle: 'Install via CLI',
    detailManifestLink: 'View manifest JSON',
    detailCopy: 'Copy',
    detailCopied: 'Copied',
    detailCliNoteCore: 'Published core package entry — import the subpath shown in the table below.',
    detailCliNoteCli: 'Runs via the local monok CLI (packages/cli) in this workspace; source files live in registry/sources/.',
    detailAiTitle: 'AI Metadata',
    detailUseWhen: 'Use when',
    detailAvoidWhen: 'Avoid when',
    detailComposition: 'Composition',
    detailNoneDoc: 'None documented',
    detailPlatformsTitle: 'Supported Platforms',
    detailMatrixHint: 'Select a row to update the install command',
    detailThFramework: 'Framework',
    detailThPlatform: 'Platform',
    detailThDistribution: 'Distribution',
    detailThMaturity: 'Maturity',
    detailThNative: 'Native Rebuild',
    detailThFallback: 'Fallback',
    detailMaturityPreview: 'Preview',
    detailMaturityExperimental: 'Experimental',
    detailMaturityStable: 'Stable',
    detailYes: 'Required',
    detailNo: 'No',
    trustMitLabel: 'MIT',
    trustMitDetail: '100% open source',
    trustScriptsLabel: '0 install scripts',
    trustScriptsDetail: 'Zero postinstall hooks',
    trustScopeLabel: 'No Charts / Rich-Text',
    trustScopeDetail: 'Explicitly out of scope',
    trustGatesLabel: '7 Gates PASS',
    trustGatesDetail: 'Automated checks verified',
    countAll: (n) => `${n} items`,
    countFiltered: (shown, total) => `Showing ${shown} of ${total}`,
  },
  zh: {
    langAttr: 'zh-CN',
    skipLink: '跳转到组件列表',
    heroTitle: '开源组件市场',
    heroLead:
      '基于零 DOM 行为契约构建的跨平台 UI 原语、AI/Agent 组件与原生服务。浏览稀疏目标矩阵、查阅 AI 选型指引，只安装你要发布的平台。',
    statArtifacts: '产物数',
    statFrameworks: '框架数',
    statPacks: '设计包',
    statCommunity: '社区模板',
    communityToggle: '社区模板',
    nativeToggle: '含原生实现',
    liveGalleries: '在线示例',
    searchLabel: '搜索组件',
    searchPlaceholder: '搜索组件名、ID、使用场景、框架...',
    searchClear: '清除',
    sortLabel: '排序',
    sortRelevance: '相关度',
    sortName: '名称 A–Z',
    sortTargets: '目标最多',
    sortMaturity: '成熟度',
    catLabel: '分类',
    fwLabel: '框架',
    packLabel: '设计包',
    tierLabel: '验证等级',
    maturityLabel: '成熟度',
    tierLegendTitle: '验证等级说明',
    resetFilters: '重置筛选',
    shortcutsBtn: '快捷键',
    shortcutsTitle: '键盘快捷键',
    shortcutsDesc: '快速浏览与检索 Monok UI 组件市场的常用按键。',
    requestCta: '申请组件',
    requestTitle: '在 GitHub 提交申请',
    emptyTitle: '没有匹配的组件',
    emptyDesc: '请尝试清空筛选条件、更换关键词，或在 GitHub 提交新组件申请。',
    copyAiContext: '复制 AI 上下文',
    copyAiContextDone: '已复制',
    copyAiContextToast: '已复制 AI 上下文片段到剪贴板',
    copyAiContextError: '无法复制 AI 上下文片段',
    detailPrev: '上一个',
    detailNext: '下一个',
    detailPrevAria: '上一个组件',
    detailNextAria: '下一个组件',
    copyLink: '复制链接',
    copyLinkDone: '已复制',
    copyLinkToast: '已复制当前筛选链接',
    copyLinkError: '无法复制筛选链接',
    exportJson: '导出 JSON',
    exportJsonDone: '已导出',
    exportJsonToast: (n) => `已导出 ${n} 条筛选结果为 JSON`,
    exportJsonError: '无法导出筛选 JSON',
    packCompareTitle: '设计包对比',
    packCompareSub: '严格隔离的 CSS Token 层，可在同一页面安全混用',
    packSolidName: 'Sculpted Solid',
    packSolidSpec: '82 CSS · 零模糊',
    packSolidDesc: '零模糊实体立体表面，内置 Crisp / Matte / Warm 三套色彩主题。',
    packEditorialName: 'Editorial',
    packEditorialSpec: '72 CSS · 零模糊',
    packEditorialDesc: '墨水与衬线细线排版、零圆角与克制动效，全程零模糊。',
    packGlassName: 'Liquid Glass',
    packGlassSpec: '71 CSS · 光学 + 降级',
    packGlassDesc: '可选高光透镜表面，内置降透明度、无 supports 与 forced-colors 完整降级。',
    detailPreviewTitle: '交互预览',
    detailPreviewHint: '可实时操作体验',
    detailBack: '返回列表',
    detailInstallTitle: '通过 CLI 安装',
    detailManifestLink: '查看清单 JSON',
    detailCopy: '复制',
    detailCopied: '已复制',
    detailCliNoteCore: '核心包入口：安装 @monok-ui/core 后按下方表格中的子路径导入。',
    detailCliNoteCli: '当前需使用仓库内 packages/cli（monok）；源码模板也可直接在 registry/sources/ 获取。',
    detailAiTitle: 'AI 使用指引',
    detailUseWhen: '适用场景',
    detailAvoidWhen: '不适用场景',
    detailComposition: '组合建议',
    detailNoneDoc: '暂无说明',
    detailPlatformsTitle: '支持平台',
    detailMatrixHint: '点击任意行切换安装命令',
    detailThFramework: '框架',
    detailThPlatform: '平台',
    detailThDistribution: '分发方式',
    detailThMaturity: '成熟度',
    detailThNative: '原生重编译',
    detailThFallback: '降级说明',
    detailMaturityPreview: '预览',
    detailMaturityExperimental: '实验性',
    detailMaturityStable: '稳定',
    detailYes: '需要',
    detailNo: '否',
    trustMitLabel: 'MIT',
    trustMitDetail: '100% 开源许可',
    trustScriptsLabel: '0 安装脚本',
    trustScriptsDetail: '无 postinstall 钩子',
    trustScopeLabel: '不含图表 / 富文本',
    trustScopeDetail: '明确划出范围边界',
    trustGatesLabel: '7 项门禁通过',
    trustGatesDetail: '自动化检查全绿',
    countAll: (n) => `共 ${n} 项`,
    countFiltered: (shown, total) => `显示 ${shown} / ${total} 项`,
  },
  ar: {
    langAttr: 'ar',
    skipLink: 'الانتقال إلى المكوّنات',
    heroTitle: 'سوق المكوّنات المفتوحة',
    heroLead:
      'عناصر واجهة متعددة المنصات ومكوّنات ذكاء اصطناعي وخدمات أصلية مبنية على عقود سلوك خالية من DOM. استعرض مصفوفة المنصات وثبّت ما تحتاجه فقط.',
    statArtifacts: 'العناصر',
    statFrameworks: 'الأُطُر',
    statPacks: 'حزم التصميم',
    statCommunity: 'المجتمع',
    communityToggle: 'قوالب المجتمع',
    nativeToggle: 'يدعم الأصلي',
    liveGalleries: 'المعارض الحية',
    searchLabel: 'البحث عن المكوّنات',
    searchPlaceholder: 'ابحث عن المكوّنات أو المعرّفات أو الأُطُر...',
    searchClear: 'مسح',
    sortLabel: 'الترتيب',
    sortRelevance: 'الأكثر صلة',
    sortName: 'الاسم أ–ي',
    sortTargets: 'الأكثر منصات',
    sortMaturity: 'النضج',
    catLabel: 'الفئة',
    fwLabel: 'إطار العمل',
    packLabel: 'حزمة التصميم',
    tierLabel: 'المستوى',
    maturityLabel: 'النضج',
    tierLegendTitle: 'مستويات التحقق',
    resetFilters: 'إعادة ضبط المرشحات',
    shortcutsBtn: 'الاختصارات',
    shortcutsTitle: 'اختصارات لوحة المفاتيح',
    shortcutsDesc: 'مفاتيح سريعة للتنقل والبحث داخل سوق Monok UI.',
    requestCta: 'اطلب مكوّناً',
    requestTitle: 'تقديم طلب على GitHub',
    emptyTitle: 'لا توجد مكوّنات مطابقة',
    emptyDesc: 'جرّب مسح المرشحات أو البحث بكلمة أخرى أو طلب مكوّن جديد عبر GitHub.',
    copyAiContext: 'نسخ سياق AI',
    copyAiContextDone: 'تم النسخ',
    copyAiContextToast: 'تم نسخ سياق AI إلى الحافظة',
    copyAiContextError: 'تعذر نسخ سياق AI',
    detailPrev: 'السابق',
    detailNext: 'التالي',
    detailPrevAria: 'المكوّن السابق',
    detailNextAria: 'المكوّن التالي',
    copyLink: 'نسخ الرابط',
    copyLinkDone: 'تم النسخ',
    copyLinkToast: 'تم نسخ رابط التصفية إلى الحافظة',
    copyLinkError: 'تعذر نسخ رابط التصفية',
    exportJson: 'تصدير JSON',
    exportJsonDone: 'تم التصدير',
    exportJsonToast: (n) => `تم تصدير ${n} عنصر بصيغة JSON`,
    exportJsonError: 'تعذر تصدير ملف JSON',
    packCompareTitle: 'مقارنة حزم التصميم',
    packCompareSub: 'طبقات CSS معزولة بالكامل يمكن مزجها بأمان في صفحة واحدة',
    packSolidName: 'Sculpted Solid',
    packSolidSpec: '82 CSS · بدون تمويه',
    packSolidDesc: 'أسطح ملموسة بدون تمويه مع سمات ألوان Crisp وMatte وWarm.',
    packEditorialName: 'Editorial',
    packEditorialSpec: '72 CSS · بدون تمويه',
    packEditorialDesc: 'خطوط تحريرية دقيقة وزوايا حادة وحركة هادئة بدون تمويه.',
    packGlassName: 'Liquid Glass',
    packGlassSpec: '71 CSS · بصري + بدائل',
    packGlassDesc: 'أسطح بصرية اختيارية مع بدائل كاملة لتقليل الشفافية والتباين العالي.',
    detailPreviewTitle: 'معاينة تفاعلية',
    detailPreviewHint: 'تجربة مباشرة',
    detailBack: 'العودة إلى الدليل',
    detailInstallTitle: 'التثبيت عبر CLI',
    detailManifestLink: 'عرض ملف JSON',
    detailCopy: 'نسخ',
    detailCopied: 'تم النسخ',
    detailCliNoteCore: 'حزمة النواة: ثبّت @monok-ui/core ثم استورد المسار الفرعي الموضح بالأسفل.',
    detailCliNoteCli: 'يعمل عبر أداة monok المحلية (packages/cli)، وتتوفر ملفات المصدر داخل registry/sources/.',
    detailAiTitle: 'بيانات AI الوصفية',
    detailUseWhen: 'متى يُستخدم',
    detailAvoidWhen: 'تجنّب عند',
    detailComposition: 'التركيب',
    detailNoneDoc: 'غير موثّق',
    detailPlatformsTitle: 'المنصات المدعومة',
    detailMatrixHint: 'اختر صفاً لتحديث أمر التثبيت',
    detailThFramework: 'الإطار',
    detailThPlatform: 'المنصة',
    detailThDistribution: 'التوزيع',
    detailThMaturity: 'النضج',
    detailThNative: 'إعادة بناء أصلية',
    detailThFallback: 'البديل',
    detailMaturityPreview: 'معاينة',
    detailMaturityExperimental: 'تجريبي',
    detailMaturityStable: 'مستقر',
    detailYes: 'مطلوب',
    detailNo: 'لا',
    trustMitLabel: 'MIT',
    trustMitDetail: 'مفتوح المصدر 100%',
    trustScriptsLabel: '0 سكربتات تثبيت',
    trustScriptsDetail: 'بلا أوامر postinstall',
    trustScopeLabel: 'بلا مخططات أو محرر نصوص',
    trustScopeDetail: 'خارج النطاق عمداً',
    trustGatesLabel: 'اجتياز 7 بوابات',
    trustGatesDetail: 'فحوصات آلية مكتملة',
    countAll: (n) => `${n} عنصر`,
    countFiltered: (shown, total) => `عرض ${shown} من ${total}`,
  },
};

const FRAMEWORK_LABELS = {
  react: 'React',
  vue: 'Vue',
  angular: 'Angular',
  'react-native': 'React Native',
  'uni-app': 'uni-app',
  wc: 'WC',
  swift: 'Swift',
  kotlin: 'Kotlin',
};

const FRAMEWORK_SHORT = {
  react: 'React',
  vue: 'Vue',
  angular: 'Angular',
  'react-native': 'RN',
  'uni-app': 'uni-app',
  wc: 'WC',
  swift: 'Swift',
  kotlin: 'Kotlin',
};

const PACK_LABELS = {
  '@monok/sculpted-solid': 'Sculpted Solid',
  '@monok/editorial': 'Editorial',
  '@monok/liquid-glass': 'Liquid Glass',
};

const TIER_LABELS = {
  official: 'Official',
  curated: 'Curated',
  verified: 'Verified',
  community: 'Community',
};

// Minimal fallback snippet used ONLY if fetch('../registry/index.json') fails
// (for example, when index.html is opened directly over file://).
const FILE_FALLBACK_REGISTRY = {
  schemaVersion: '1',
  generatedAt: 'embedded-fallback',
  items: [
    {
      id: '@monok/solid-button',
      name: 'Sculpted Solid Button',
      version: '0.1.0',
      kind: 'component',
      license: 'MIT',
      author: 'Monok UI Core Team',
      designPack: '@monok/sculpted-solid',
      behaviorContract: { id: '@monok/button', version: '1.0.0' },
      manifestPath: 'manifests/solid-button.manifest.json',
      ai: {
        summary:
          'Zero-blur sculpted solid action button with inset top rim highlight, WCAG AA calibrated action surface, and async pending/done feedback.',
        useWhen: [
          'Primary form submissions and CTA triggers',
          'Async save, confirm, or payment actions needing pending/complete feedback',
        ],
        avoidWhen: [
          'Standard navigation links where an anchor or router Link should be used',
        ],
        composition: [
          'Pair with @monok/solid-sheet footer action bars',
        ],
      },
      implementations: [
        { target: { framework: 'react', platform: 'web' }, distribution: 'source', maturity: 'preview' },
        { target: { framework: 'vue', platform: 'web' }, distribution: 'source', maturity: 'preview' },
        {
          target: { framework: 'react-native', platform: 'ios', renderer: 'fabric' },
          distribution: 'package',
          maturity: 'experimental',
          requiresNativeRebuild: false,
          fallback: 'Skips Taptic feedback when @monok-ui/rn-native haptics is absent.',
        },
        {
          target: { framework: 'uni-app', platform: 'mp-weixin-webview' },
          distribution: 'uni-module',
          maturity: 'experimental',
          requiresNativeRebuild: false,
          fallback: 'Uses native hover-class tactile feedback with zero JS press lag.',
        },
      ],
      verification: { highestTier: 'official', records: [] },
    },
    {
      id: '@monok/editorial-button',
      name: 'Editorial Roll-Up Button',
      version: '0.1.0',
      kind: 'component',
      license: 'MIT',
      author: 'Monok UI Core Team',
      designPack: '@monok/editorial',
      behaviorContract: { id: '@monok/button', version: '1.0.0' },
      manifestPath: 'manifests/editorial-button.manifest.json',
      ai: {
        summary:
          'High-craft Editorial button with two-layer clipped roll-up typography and rotating directional glyph over @monok/button.',
        useWhen: ['Editorial galleries, brand landing pages, and studio showcase CTAs'],
        avoidWhen: ['Dense productivity toolbars or React Native / WeChat Mini-Program screens'],
        composition: ['Coexists safely on the same page as @monok/solid-button via --mk-editorial-* token isolation'],
      },
      implementations: [
        {
          target: { framework: 'react', platform: 'web' },
          distribution: 'package',
          maturity: 'preview',
          requiresNativeRebuild: false,
          fallback: 'Disables dual-layer roll-up transform under prefers-reduced-motion.',
        },
      ],
      verification: { highestTier: 'verified', records: [] },
    },
    {
      id: '@community/flight-card',
      name: 'Flight Status Card',
      version: '0.1.0',
      kind: 'component',
      license: 'MIT',
      author: 'Community',
      designPack: '@monok/sculpted-solid',
      manifestPath: 'manifests/flight-card.manifest.json',
      ai: {
        summary:
          'Independent community consumer-mobile boarding and flight-status card installed via source distribution.',
        useWhen: ['Travel, itinerary, and live departure status cards on Web or React Native'],
        avoidWhen: ['Interactive charting or live radar map visualizations (charts are out of scope)'],
        composition: ['Pair with @monok/solid-live-pill for live boarding updates'],
      },
      implementations: [
        { target: { framework: 'react', platform: 'web' }, distribution: 'source', maturity: 'preview' },
        {
          target: { framework: 'react-native', platform: 'ios', renderer: 'fabric' },
          distribution: 'source',
          maturity: 'experimental',
        },
      ],
      verification: { highestTier: 'community', records: [] },
    },
  ],
};

const state = {
  items: [],
  query: '',
  category: 'all',
  framework: 'all',
  pack: 'all',
  tier: 'all',
  maturity: 'all',
  communityOnly: false,
  nativeOnly: false,
  sort: 'relevance',
  locale: 'en',
  activeItem: null,
  activeTargetIndex: 0,
  catalogScrollY: 0,
  lastFocused: null,
  copyTimer: null,
  aiCopyTimer: null,
  linkCopyTimer: null,
  exportJsonTimer: null,
};

const VALID_FRAMEWORKS = new Set(['react', 'vue', 'angular', 'react-native', 'uni-app', 'wc']);
const VALID_PACKS = new Set(['@monok/sculpted-solid', '@monok/editorial', '@monok/liquid-glass']);
const VALID_TIERS = new Set(['official', 'verified', 'community']);
const VALID_SORTS = new Set(['name', 'targets', 'maturity']);

function hydrateFiltersFromUrl() {
  let params;
  try {
    params = new URLSearchParams(window.location.search);
  } catch {
    return;
  }

  const q = params.get('q');
  if (q !== null) {
    state.query = q.trim();
  }
  const fw = params.get('fw');
  if (fw && VALID_FRAMEWORKS.has(fw)) {
    state.framework = fw;
  }
  const pack = params.get('pack');
  if (pack && VALID_PACKS.has(pack)) {
    state.pack = pack;
  }
  const tier = params.get('tier');
  if (tier && VALID_TIERS.has(tier)) {
    state.tier = tier;
  }
  const sort = params.get('sort');
  if (sort && VALID_SORTS.has(sort)) {
    state.sort = sort;
  }
  const community = params.get('community');
  if (community === '1' || community === 'true') {
    state.communityOnly = true;
  }
  const native = params.get('native');
  if (native === '1' || native === 'true') {
    state.nativeOnly = true;
  }

  const searchInput = document.getElementById('search-input');
  const searchClear = document.getElementById('search-clear');
  const searchKbd = document.getElementById('search-kbd');
  if (searchInput instanceof HTMLInputElement) {
    searchInput.value = state.query;
  }
  if (searchClear) searchClear.hidden = state.query.length === 0;
  if (searchKbd) searchKbd.hidden = state.query.length > 0;

  const sortSelect = document.getElementById('sort-select');
  if (sortSelect instanceof HTMLSelectElement) {
    sortSelect.value = state.sort;
  }

  const communityBtn = document.getElementById('community-filter-btn');
  if (communityBtn) communityBtn.setAttribute('aria-pressed', String(state.communityOnly));

  const nativeBtn = document.getElementById('native-filter-btn');
  if (nativeBtn) nativeBtn.setAttribute('aria-pressed', String(state.nativeOnly));

  for (const pill of document.querySelectorAll('.mk-pill[data-filter]')) {
    const group = pill.getAttribute('data-filter');
    const value = pill.getAttribute('data-value');
    if (!group || !value) continue;
    pill.setAttribute('aria-pressed', String(state[group] === value));
  }
}

function syncFiltersToUrl() {
  try {
    const params = new URLSearchParams();
    if (state.query) params.set('q', state.query);
    if (state.framework !== 'all') params.set('fw', state.framework);
    if (state.pack !== 'all') params.set('pack', state.pack);
    if (state.tier !== 'all') params.set('tier', state.tier);
    if (state.sort !== 'relevance') params.set('sort', state.sort);
    if (state.communityOnly) params.set('community', '1');
    if (state.nativeOnly) params.set('native', '1');

    const queryString = params.toString();
    const base = `${window.location.pathname}${queryString ? `?${queryString}` : ''}${window.location.hash}`;
    window.history.replaceState(null, '', base);
  } catch {
    // Ignore history API restrictions on file:// or sandboxed frames.
  }
}

const CATEGORY_LABELS = {
  forms: 'Forms',
  overlays: 'Overlays',
  'ai-agent': 'AI / Agent',
  mobile: 'Mobile',
  'core-contracts': 'Core Contracts',
};

function inferCategories(item) {
  const id = String(item.id || '').toLowerCase();
  const kind = String(item.kind || '').toLowerCase();
  const summary = String(item.ai?.summary || '').toLowerCase();
  const text = `${id} ${summary}`;
  const categories = new Set();

  if (
    kind === 'behavior-contract' ||
    kind === 'native-service' ||
    id.includes('wc-primitives') ||
    /\b(behavior contract|zero-dom|state machine|monoknativecore)\b/.test(text)
  ) {
    categories.add('core-contracts');
  }

  if (
    /\b(ai|agent|agentic|streaming|prompt|citation|thinking|chain-of-thought|approvalbanner|modelpicker|copilot)\b/.test(
      text
    )
  ) {
    categories.add('ai-agent');
  }

  if (
    /\b(dialog|alert-dialog|sheet|action-sheet|popover|tooltip|dropdown-menu|menu|command-palette|toast|drawer|modal|overlay)\b/.test(
      text
    )
  ) {
    categories.add('overlays');
  }

  if (
    /\b(uni-app|mini-program|swipe|dock|floating-dock|live-pill|ticket-card|flight-card|action-sheet|pin-input|hold-to-confirm|mobile|boarding|wechat)\b/.test(
      text
    )
  ) {
    categories.add('mobile');
  }

  if (
    /\b(button|input|textarea|checkbox|switch|slider|select|combobox|radio|rating|calendar|number-input|pin-input|search-bar|toggle-group|hold-to-confirm|stepper|form)\b/.test(
      text
    )
  ) {
    categories.add('forms');
  }

  return Array.from(categories);
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'className') {
      node.className = value;
    } else if (key === 'textContent') {
      node.textContent = value;
    } else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else {
      node.setAttribute(key, String(value));
    }
  }
  for (const child of children) {
    if (child === undefined || child === null || child === false) continue;
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors (e.g. private mode or restricted file:// origins).
  }
}

function applyTheme(preset, mode) {
  const root = document.documentElement;
  if (preset) {
    root.setAttribute('data-mk-preset', preset);
    writeStorage(STORAGE_PRESET_KEY, preset);
    for (const btn of document.querySelectorAll('[data-preset]')) {
      const checked = btn.getAttribute('data-preset') === preset;
      btn.setAttribute('aria-checked', String(checked));
      btn.setAttribute('data-state', checked ? 'checked' : 'unchecked');
    }
    for (const preview of document.querySelectorAll('[data-mk-design="solid"][data-mk-preset]')) {
      preview.setAttribute('data-mk-preset', preset);
    }
  }
  if (mode) {
    root.setAttribute('data-mk-mode', mode);
    writeStorage(STORAGE_MODE_KEY, mode);
    for (const btn of document.querySelectorAll('[data-mode]')) {
      const checked = btn.getAttribute('data-mode') === mode;
      btn.setAttribute('aria-checked', String(checked));
      btn.setAttribute('data-state', checked ? 'checked' : 'unchecked');
    }
    for (const preview of document.querySelectorAll('[data-mk-mode]')) {
      if (preview !== root) preview.setAttribute('data-mk-mode', mode);
    }
  }
}

function applyDirection(dir, persist = true) {
  const nextDir = dir === 'rtl' ? 'rtl' : 'ltr';
  document.documentElement.dir = nextDir;
  document.documentElement.setAttribute('dir', nextDir);
  if (persist) {
    writeStorage(STORAGE_DIR_KEY, nextDir);
  }
  for (const btn of document.querySelectorAll('[data-dir]')) {
    const checked = btn.getAttribute('data-dir') === nextDir;
    btn.setAttribute('aria-checked', String(checked));
    btn.setAttribute('data-state', checked ? 'checked' : 'unchecked');
  }
  syncDetailNavButtons();
}

function getLocaleStrings() {
  return LOCALE_STRINGS[state.locale] || LOCALE_STRINGS.en;
}

function syncDetailNavButtons() {
  const prevBtn = document.getElementById('detail-prev-btn');
  const nextBtn = document.getElementById('detail-next-btn');
  const strings = getLocaleStrings();
  const isRtl = document.documentElement.dir === 'rtl';
  const list = getFilteredItems();
  const canCycle = list.length > 1;

  if (prevBtn) {
    prevBtn.textContent = isRtl ? `→ ${strings.detailPrev}` : `← ${strings.detailPrev}`;
    prevBtn.setAttribute('aria-label', strings.detailPrevAria);
    prevBtn.disabled = !canCycle;
  }
  if (nextBtn) {
    nextBtn.textContent = isRtl ? `${strings.detailNext} ←` : `${strings.detailNext} →`;
    nextBtn.setAttribute('aria-label', strings.detailNextAria);
    nextBtn.disabled = !canCycle;
  }
}

function setTextById(id, text) {
  const node = document.getElementById(id);
  if (node) node.textContent = text;
}

function applyLocale(locale, options = {}) {
  const nextLocale = locale === 'zh' || locale === 'ar' ? locale : 'en';
  const strings = LOCALE_STRINGS[nextLocale];
  const syncDir = options.syncDir !== false;

  state.locale = nextLocale;
  document.documentElement.lang = strings.langAttr;
  writeStorage(STORAGE_LOCALE_KEY, nextLocale);

  for (const btn of document.querySelectorAll('[data-locale]')) {
    const checked = btn.getAttribute('data-locale') === nextLocale;
    btn.setAttribute('aria-checked', String(checked));
    btn.setAttribute('data-state', checked ? 'checked' : 'unchecked');
  }

  setTextById('skip-link', strings.skipLink);
  setTextById('hero-title', strings.heroTitle);
  setTextById('hero-lead', strings.heroLead);
  setTextById('stat-label-artifacts', strings.statArtifacts);
  setTextById('stat-label-frameworks', strings.statFrameworks);
  setTextById('stat-label-packs', strings.statPacks);
  setTextById('stat-label-community', strings.statCommunity);
  setTextById('community-filter-label', strings.communityToggle);
  setTextById('native-filter-label', strings.nativeToggle);
  setTextById('live-galleries-label', strings.liveGalleries);
  setTextById('search-label', strings.searchLabel);
  setTextById('search-clear', strings.searchClear);
  setTextById('sort-label', strings.sortLabel);
  setTextById('sort-opt-relevance', strings.sortRelevance);
  setTextById('sort-opt-name', strings.sortName);
  setTextById('sort-opt-targets', strings.sortTargets);
  setTextById('sort-opt-maturity', strings.sortMaturity);
  setTextById('filter-cat-label', strings.catLabel);
  setTextById('filter-fw-label', strings.fwLabel);
  setTextById('filter-pack-label', strings.packLabel);
  setTextById('filter-tier-label', strings.tierLabel);
  setTextById('filter-maturity-label', strings.maturityLabel);
  setTextById('tier-legend-title', strings.tierLegendTitle);
  setTextById('reset-filters-btn', strings.resetFilters);
  setTextById('empty-reset-btn', strings.resetFilters);
  setTextById('shortcuts-btn-label', strings.shortcutsBtn);
  setTextById('shortcuts-title', strings.shortcutsTitle);
  setTextById('shortcuts-desc', strings.shortcutsDesc);
  setTextById('open-request-btn', strings.requestCta);
  setTextById('empty-request-btn', strings.requestCta);
  setTextById('request-title', strings.requestTitle);
  setTextById('empty-title', strings.emptyTitle);
  setTextById('empty-desc', strings.emptyDesc);
  setTextById('copy-ai-context-btn', strings.copyAiContext);
  setTextById('detail-preview-heading', strings.detailPreviewTitle);
  setTextById('detail-preview-hint', strings.detailPreviewHint);
  setTextById('detail-back-label', strings.detailBack);
  const backBtn = document.getElementById('detail-close-btn');
  if (backBtn) backBtn.setAttribute('aria-label', strings.detailBack);
  setTextById('detail-install-heading', strings.detailInstallTitle);
  setTextById('detail-manifest-link', strings.detailManifestLink);
  setTextById('ai-meta-heading', strings.detailAiTitle);
  setTextById('matrix-heading', strings.detailPlatformsTitle);
  setTextById('detail-matrix-hint', strings.detailMatrixHint);
  setTextById('th-framework', strings.detailThFramework);
  setTextById('th-platform', strings.detailThPlatform);
  setTextById('th-distribution', strings.detailThDistribution);
  setTextById('th-maturity', strings.detailThMaturity);
  setTextById('th-native', strings.detailThNative);
  setTextById('th-fallback', strings.detailThFallback);
  const copyCliBtn = document.getElementById('copy-cli-btn');
  if (copyCliBtn && copyCliBtn.getAttribute('data-state') !== 'completed') {
    copyCliBtn.textContent = strings.detailCopy;
  }
  syncDetailNavButtons();
  setTextById('copy-filter-link-btn', strings.copyLink);
  setTextById('export-filtered-json-btn', strings.exportJson);
  setTextById('pack-compare-title', strings.packCompareTitle);
  setTextById('pack-compare-sub', strings.packCompareSub);
  setTextById('pack-solid-name', strings.packSolidName);
  setTextById('pack-solid-spec', strings.packSolidSpec);
  setTextById('pack-solid-desc', strings.packSolidDesc);
  setTextById('pack-editorial-name', strings.packEditorialName);
  setTextById('pack-editorial-spec', strings.packEditorialSpec);
  setTextById('pack-editorial-desc', strings.packEditorialDesc);
  setTextById('pack-glass-name', strings.packGlassName);
  setTextById('pack-glass-spec', strings.packGlassSpec);
  setTextById('pack-glass-desc', strings.packGlassDesc);
  setTextById('trust-mit-label', strings.trustMitLabel);
  setTextById('trust-mit-detail', strings.trustMitDetail);
  setTextById('trust-scripts-label', strings.trustScriptsLabel);
  setTextById('trust-scripts-detail', strings.trustScriptsDetail);
  setTextById('trust-scope-label', strings.trustScopeLabel);
  setTextById('trust-scope-detail', strings.trustScopeDetail);
  setTextById('trust-gates-label', strings.trustGatesLabel);
  setTextById('trust-gates-detail', strings.trustGatesDetail);

  const searchInput = document.getElementById('search-input');
  if (searchInput instanceof HTMLInputElement) {
    searchInput.placeholder = strings.searchPlaceholder;
  }

  const shortcutsBtn = document.getElementById('open-shortcuts-btn');
  if (shortcutsBtn) {
    shortcutsBtn.setAttribute('title', `${strings.shortcutsTitle} (?)`);
  }

  if (syncDir) {
    // Auto-switch to RTL for Arabic (while explicit LTR/RTL toggle still overrides).
    applyDirection(nextLocale === 'ar' ? 'rtl' : 'ltr', true);
  }

  if (state.items.length > 0) {
    renderCatalog();
  }
  const detailView = document.getElementById('detail-view');
  if (detailView && !detailView.hidden && state.activeItem) {
    openDetailModal(state.activeItem, { focusModal: false });
  }
}

function showToast(message, tone = 'info') {
  const viewport = document.getElementById('toast-viewport');
  if (!viewport) return;

  const toast = el('div', {
    'data-scope': 'toast',
    'data-part': 'item',
    'data-tone': tone,
    role: 'status',
  });

  const text = el('span', { textContent: message });
  const closeBtn = el('button', {
    type: 'button',
    'data-scope': 'toast',
    'data-part': 'close-trigger',
    'aria-label': 'Dismiss notification',
    textContent: '×',
    onClick: () => toast.remove(),
  });

  toast.append(text, closeBtn);
  viewport.appendChild(toast);

  window.setTimeout(() => {
    toast.remove();
  }, 2800);
}

function formatFrameworkLabel(fw) {
  return FRAMEWORK_LABELS[fw] || fw;
}

function formatPackLabel(pack) {
  if (!pack) return 'Core / Native Service';
  return PACK_LABELS[pack] || pack;
}

function getItemTier(item) {
  return item.verification?.highestTier || 'community';
}

function isCoreContractImpl(impl) {
  return (
    impl?.package?.name === '@monok-ui/core' ||
    String(impl?.id || '').startsWith('core-')
  );
}

function getTargetKey(impl) {
  const fw = impl?.target?.framework || '';
  const plat = impl?.target?.platform || '';
  return `${fw}/${plat}`;
}

function getTargetDuplicateCounts(impls = []) {
  const counts = new Map();
  for (const impl of impls) {
    const key = getTargetKey(impl);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return counts;
}

function formatImplPickerLabel(impl, dupCounts) {
  const fw = impl?.target?.framework || '—';
  const plat = impl?.target?.platform || '—';
  if (isCoreContractImpl(impl)) {
    const subpath = impl?.package?.subpath ? impl.package.subpath.replace(/^\.\//, '') : '';
    if ((dupCounts.get(getTargetKey(impl)) || 0) > 1) {
      return `Core / ${subpath || impl?.id || plat}`;
    }
    if (impl?.id === 'core-es2022') {
      return 'Core / ES2022';
    }
    return `Core / ${plat === 'ios' ? 'RN iOS' : plat === 'android' ? 'RN Android' : plat}`;
  }
  const base = `${FRAMEWORK_SHORT[fw] || fw} / ${plat}`;
  if ((dupCounts.get(getTargetKey(impl)) || 0) > 1 && impl?.id) {
    return `${base} (${impl.id})`;
  }
  return base;
}

function formatImplPlatformLabel(impl) {
  const plat = impl?.target?.platform || '—';
  if (isCoreContractImpl(impl) && impl?.id === 'core-es2022' && plat === 'web') {
    return 'universal';
  }
  return plat;
}

function formatImplCliCommand(item, impl) {
  if (isCoreContractImpl(impl) && impl?.package?.name === '@monok-ui/core') {
    return 'pnpm add @monok-ui/core';
  }
  if (impl?.target?.framework && impl?.target?.platform) {
    return `monok add ${item.id} --framework ${impl.target.framework} --platform ${impl.target.platform}`;
  }
  return `monok inspect ${item.id}`;
}

function summarizeTargets(implementations = []) {
  const seen = new Set();
  const labels = [];
  for (const impl of implementations) {
    const fw = impl.target?.framework || '';
    const plat = impl.target?.platform || '';
    let label = isCoreContractImpl(impl) ? 'Core' : (FRAMEWORK_SHORT[fw] || fw);
    if (!isCoreContractImpl(impl)) {
      if (fw === 'react-native' && plat === 'ios') label = 'RN iOS';
      else if (fw === 'react-native' && plat === 'android') label = 'RN Android';
      else if (fw === 'uni-app' && plat.startsWith('mp-weixin')) label = 'uni-app MP';
    }
    if (!seen.has(label)) {
      seen.add(label);
      labels.push(label);
    }
  }
  return labels.join(' · ') || 'No targets listed';
}

function makeBadge(text, className) {
  return el('span', {
    'data-scope': 'badge',
    'data-part': 'root',
    className,
    textContent: text,
  });
}

function scoreSearchMatch(item, queryLower) {
  const id = String(item.id || '').toLowerCase();
  const name = String(item.name || '').toLowerCase();
  const slashIdx = id.indexOf('/');
  const idSlug = slashIdx >= 0 ? id.slice(slashIdx + 1) : id;

  // Tier 0: exact id, slug, or name match
  if (id === queryLower || name === queryLower || idSlug === queryLower) {
    return 0;
  }
  // Tier 1: prefix match on id, slug, or name
  if (id.startsWith(queryLower) || name.startsWith(queryLower) || idSlug.startsWith(queryLower)) {
    return 1;
  }
  // Tier 2: tag, feature, summary, framework, or contract substring match
  return 2;
}

function hasNativeTarget(item) {
  if (item.kind === 'native-service') return true;
  return (item.implementations || []).some(
    (impl) =>
      impl.requiresNativeRebuild === true ||
      impl.target?.framework === 'swift' ||
      impl.target?.framework === 'kotlin',
  );
}

function matchesFilters(item) {
  if (state.communityOnly && !String(item.id || '').startsWith('@community/')) {
    return false;
  }

  if (state.nativeOnly && !hasNativeTarget(item)) {
    return false;
  }

  if (state.category !== 'all') {
    const categories = inferCategories(item);
    if (!categories.includes(state.category)) {
      return false;
    }
  }

  if (state.tier !== 'all' && getItemTier(item) !== state.tier) {
    return false;
  }

  if (state.maturity !== 'all') {
    const hasMaturity = (item.implementations || []).some(
      (impl) => String(impl.maturity || '').toLowerCase() === state.maturity,
    );
    if (!hasMaturity) return false;
  }

  if (state.pack !== 'all' && item.designPack !== state.pack) {
    return false;
  }

  if (state.framework !== 'all') {
    const hasFw = (item.implementations || []).some(
      (impl) => impl.target?.framework === state.framework,
    );
    if (!hasFw) return false;
  }

  if (state.query) {
    const q = state.query.toLowerCase();
    const haystack = [
      item.id,
      item.name,
      item.author,
      item.designPack || '',
      formatPackLabel(item.designPack),
      item.behaviorContract?.id || '',
      item.ai?.summary || '',
      ...(item.ai?.useWhen || []),
      ...(item.implementations || []).map(
        (impl) => `${impl.target?.framework || ''} ${impl.target?.platform || ''} ${impl.target?.renderer || ''}`,
      ),
    ]
      .join(' ')
      .toLowerCase();
    if (!haystack.includes(q)) return false;
  }

  return true;
}

function renderSummary() {
  const summaryEl = document.getElementById('registry-summary');
  const artifactsEl = document.getElementById('stat-artifacts');
  const frameworksEl = document.getElementById('stat-frameworks');
  const packsEl = document.getElementById('stat-packs');
  const communityEl = document.getElementById('stat-community');

  const frameworks = new Set();
  const packs = new Set();
  let communityCount = 0;
  for (const item of state.items) {
    if (String(item.id || '').startsWith('@community/')) communityCount += 1;
    if (item.designPack) packs.add(item.designPack);
    for (const impl of item.implementations || []) {
      if (impl.target?.framework) frameworks.add(impl.target.framework);
    }
  }

  if (summaryEl) {
    summaryEl.textContent = `${state.items.length} artifacts · ${frameworks.size} frameworks/runtimes · ${packs.size} design packs · ${communityCount} community`;
  }
  if (artifactsEl) artifactsEl.textContent = String(state.items.length);
  if (frameworksEl) frameworksEl.textContent = String(frameworks.size);
  if (packsEl) packsEl.textContent = String(packs.size);
  if (communityEl) communityEl.textContent = String(communityCount);
}

function getMaturityRank(item) {
  let highest = 0;
  for (const impl of item.implementations || []) {
    const level = String(impl.maturity || '').toLowerCase();
    if (level === 'stable') highest = Math.max(highest, 4);
    else if (level === 'preview') highest = Math.max(highest, 3);
    else if (level === 'beta') highest = Math.max(highest, 2);
    else if (level === 'experimental') highest = Math.max(highest, 1);
  }
  return highest;
}

function getTargetCount(item) {
  const seen = new Set();
  for (const impl of item.implementations || []) {
    const fw = impl.target?.framework || '';
    const plat = impl.target?.platform || '';
    seen.add(`${fw}/${plat}`);
  }
  return seen.size;
}

function getFilteredItems() {
  const filtered = state.items.filter(matchesFilters);
  if (state.sort === 'name') {
    filtered.sort((a, b) => {
      const nameDiff = String(a.name || '').localeCompare(String(b.name || ''));
      if (nameDiff !== 0) return nameDiff;
      return String(a.id || '').localeCompare(String(b.id || ''));
    });
  } else if (state.sort === 'targets') {
    filtered.sort((a, b) => {
      const targetDiff = getTargetCount(b) - getTargetCount(a);
      if (targetDiff !== 0) return targetDiff;
      const nameDiff = String(a.name || '').localeCompare(String(b.name || ''));
      if (nameDiff !== 0) return nameDiff;
      return String(a.id || '').localeCompare(String(b.id || ''));
    });
  } else if (state.sort === 'maturity') {
    filtered.sort((a, b) => {
      const rankDiff = getMaturityRank(b) - getMaturityRank(a);
      if (rankDiff !== 0) return rankDiff;
      const nameDiff = String(a.name || '').localeCompare(String(b.name || ''));
      if (nameDiff !== 0) return nameDiff;
      return String(a.id || '').localeCompare(String(b.id || ''));
    });
  } else if (state.query) {
    const q = state.query.toLowerCase();
    filtered.sort((a, b) => {
      const rankDiff = scoreSearchMatch(a, q) - scoreSearchMatch(b, q);
      if (rankDiff !== 0) return rankDiff;
      const nameDiff = String(a.name || '').localeCompare(String(b.name || ''));
      if (nameDiff !== 0) return nameDiff;
      return String(a.id || '').localeCompare(String(b.id || ''));
    });
  }
  return filtered;
}

function buildCardPreview(item) {
  const id = String(item.id || '').toLowerCase();
  const name = String(item.name || '').toLowerCase();
  const key = `${id} ${name}`;
  const packAttr =
    item.designPack === '@monok/editorial'
      ? 'editorial'
      : item.designPack === '@monok/liquid-glass'
        ? 'glass'
        : 'solid';

  const stage = el('div', { className: 'mk-mini-stage', 'data-pack': packAttr });

  if (id === '@community/ai-status-card' || (key.includes('ai') && key.includes('status'))) {
    stage.appendChild(
      el('div', { className: 'mk-mini-stack' }, [
        el('div', { className: 'mk-mini-row' }, [
          el('strong', { textContent: 'Release Agent' }),
          makeBadge('Awaiting', 'mk-badge-community'),
        ]),
        el('div', { className: 'mk-mini-row' }, [
          el('span', { className: 'mk-mini-mono', textContent: '1.8s · 790 tok' }),
          el('span', { className: 'mk-mini-btn', textContent: 'Approve' }),
        ]),
      ]),
    );
  } else if (id === '@monok/highlight-match' || id === '@community/search-snippet-card' || key.includes('highlight')) {
    stage.appendChild(
      el('div', { className: 'mk-mini-stack' }, [
        el('span', { className: 'mk-mini-mono', textContent: 'Search: "React"' }),
        el('span', {}, [
          document.createTextNode('Shared across '),
          el('mark', { className: 'mk-preview-mark', textContent: 'React' }),
          document.createTextNode(', Vue & RN'),
        ]),
      ]),
    );
  } else if (key.includes('hsts')) {
    stage.append(
      el('span', { className: 'mk-mini-mono', textContent: 'max-age=31536000' }),
      makeBadge('Preload', 'mk-badge-preview'),
    );
  } else if (key.includes('accept-language')) {
    stage.append(
      el('span', { className: 'mk-mini-mono', textContent: 'zh-TW, en;q=0.8' }),
      makeBadge('zh-TW', 'mk-badge-preview'),
    );
  } else if (key.includes('encoding')) {
    stage.append(
      el('span', { className: 'mk-mini-mono', textContent: 'br · gzip · identity' }),
      makeBadge('br', 'mk-badge-preview'),
    );
  } else if (key.includes('skeleton')) {
    stage.appendChild(
      el('div', { className: 'mk-mini-stack' }, [
        el('div', { className: 'mk-mini-skel', style: 'width: 68%;' }),
        el('div', { className: 'mk-mini-skel', style: 'width: 92%;' }),
        el('div', { className: 'mk-mini-skel', style: 'width: 48%;' }),
      ]),
    );
  } else if (key.includes('kbd') || key.includes('shortcut') || key.includes('hotkey')) {
    stage.append(
      el('span', { textContent: 'Command Palette' }),
      el('div', { className: 'mk-preview-kbd-row' }, [
        el('kbd', { className: 'mk-mini-kbd', textContent: 'Ctrl' }),
        el('kbd', { className: 'mk-mini-kbd', textContent: 'K' }),
      ]),
    );
  } else if (key.includes('switch') || key.includes('toggle') || key.includes('feature-flag')) {
    stage.append(
      el('span', { textContent: 'Notifications' }),
      el('span', { className: 'mk-mini-switch' }, [el('span', { className: 'mk-mini-switch-knob' })]),
    );
  } else if (key.includes('slider') || key.includes('meter') || key.includes('progress') || key.includes('quota') || key.includes('rate-limit')) {
    stage.appendChild(
      el('div', { className: 'mk-mini-stack' }, [
        el('div', { className: 'mk-mini-row' }, [
          el('span', { textContent: 'Usage' }),
          el('span', { className: 'mk-mini-mono', textContent: '68%' }),
        ]),
        el('div', { className: 'mk-mini-track' }, [
          el('div', { className: 'mk-mini-fill', style: 'width: 68%;' }),
        ]),
      ]),
    );
  } else if (key.includes('avatar') || key.includes('initials')) {
    stage.append(
      el('div', { className: 'mk-mini-avatars' }, [
        el('span', { className: 'mk-mini-avatar', textContent: 'MK' }),
        el('span', { className: 'mk-mini-avatar', textContent: 'UI' }),
        el('span', { className: 'mk-mini-avatar', textContent: '+3' }),
      ]),
      makeBadge('Team', 'mk-badge-neutral'),
    );
  } else if (key.includes('tabs') || key.includes('segment') || key.includes('pagination') || key.includes('stepper')) {
    stage.appendChild(
      el('div', { className: 'mk-mini-seg' }, [
        el('span', { className: 'mk-mini-seg-item', 'data-active': 'true', textContent: 'Overview' }),
        el('span', { className: 'mk-mini-seg-item', textContent: 'Code' }),
        el('span', { className: 'mk-mini-seg-item', textContent: 'API' }),
      ]),
    );
  } else if (key.includes('input') || key.includes('field') || key.includes('search') || key.includes('password') || key.includes('pin') || key.includes('api-key')) {
    stage.append(
      el('span', { className: 'mk-mini-input', textContent: key.includes('api-key') ? 'mk_live_••••9f2a' : 'Search components...' }),
      el('span', { className: 'mk-mini-btn mk-mini-btn-ghost', textContent: 'Go' }),
    );
  } else if (key.includes('banner') || key.includes('callout') || key.includes('toast') || key.includes('notice') || key.includes('alert') || key.includes('error-summary')) {
    stage.appendChild(
      el('div', { className: 'mk-mini-notice', textContent: 'Changes saved · Ready to deploy' }),
    );
  } else if (key.includes('button') || key.includes('cta') || key.includes('action')) {
    stage.append(
      el('span', { className: 'mk-mini-btn', textContent: 'Primary' }),
      el('span', { className: 'mk-mini-btn mk-mini-btn-ghost', textContent: 'Secondary' }),
    );
  } else if (item.kind === 'native-service') {
    stage.append(
      makeBadge('Swift · iOS', 'mk-badge-official'),
      makeBadge('Kotlin · Android', 'mk-badge-preview'),
    );
  } else if (
    key.includes('csp') ||
    key.includes('etag') ||
    key.includes('mime') ||
    key.includes('origin') ||
    key.includes('header') ||
    key.includes('semver') ||
    key.includes('badge') ||
    key.includes('pill')
  ) {
    stage.append(
      el('span', { className: 'mk-mini-mono', textContent: item.id.split('/').pop() || item.name }),
      makeBadge('Verified', 'mk-badge-preview'),
    );
  } else {
    stage.appendChild(
      el('div', { className: 'mk-mini-stack' }, [
        el('div', { className: 'mk-mini-row' }, [
          el('strong', { style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;', textContent: item.name }),
          el('span', { className: 'mk-mini-btn', textContent: 'View' }),
        ]),
        el('div', { className: 'mk-mini-skel', style: 'width: 72%;' }),
      ]),
    );
  }

  return el(
    'div',
    {
      className: `mk-card-preview${packAttr === 'glass' ? ' mk-card-preview-glass' : ''}`,
      'aria-hidden': 'true',
      'data-mk-design': packAttr,
      'data-mk-preset': 'crisp',
      'data-mk-mode': document.documentElement.getAttribute('data-mk-mode') || 'light',
    },
    [stage],
  );
}

function renderCatalog() {
  const grid = document.getElementById('catalog-grid');
  const empty = document.getElementById('empty-state');
  const countEl = document.getElementById('result-count');
  const resetBtn = document.getElementById('reset-filters-btn');
  if (!grid || !empty || !countEl || !resetBtn) return;

  const filtered = getFilteredItems();
  const hasActiveFilter =
    Boolean(state.query) ||
    state.category !== 'all' ||
    state.framework !== 'all' ||
    state.pack !== 'all' ||
    state.tier !== 'all' ||
    state.maturity !== 'all' ||
    state.communityOnly ||
    state.nativeOnly ||
    state.sort !== 'relevance';

  const strings = getLocaleStrings();
  countEl.textContent =
    filtered.length === state.items.length
      ? strings.countAll(filtered.length)
      : strings.countFiltered(filtered.length, state.items.length);
  resetBtn.hidden = !hasActiveFilter;

  const emptyResetBtn = document.getElementById('empty-reset-btn');
  if (emptyResetBtn) {
    emptyResetBtn.hidden = !hasActiveFilter;
  }

  grid.textContent = '';

  if (filtered.length === 0) {
    empty.hidden = false;
    return;
  }
  empty.hidden = true;

  for (const item of filtered) {
    const tier = getItemTier(item);
    const card = el(
      'button',
      {
        type: 'button',
        className: 'mk-card',
        'data-scope': 'card',
        'data-part': 'root',
        'aria-label': `Inspect ${item.name} (${item.id})`,
        onClick: () => openDetailModal(item),
      },
      [
        buildCardPreview(item),
        el('div', { className: 'mk-card-top' }, [
          el('div', { className: 'mk-card-titles' }, [
            el('h2', { className: 'mk-card-name', textContent: item.name }),
            el('p', {
              className: 'mk-card-id',
              textContent: `${item.id} · v${item.version}`,
            }),
          ]),
          makeBadge(TIER_LABELS[tier] || tier, `mk-badge-${tier}`),
        ]),
        el('p', { className: 'mk-card-summary', textContent: item.ai?.summary || '' }),
        el('div', { className: 'mk-card-footer' }, [
          el('div', { className: 'mk-card-targets' }, [
            document.createTextNode(summarizeTargets(item.implementations)),
            el('span', {
              className: 'mk-card-pack',
              textContent: item.kind === 'native-service'
                ? 'Shared Native Service'
                : formatPackLabel(item.designPack),
            }),
          ]),
          el('span', { className: 'mk-card-cta', textContent: 'Inspect →' }),
        ]),
      ],
    );
    grid.appendChild(card);
  }
}

function updateCliSelection(item, targetIndex) {
  const impls = item.implementations || [];
  const safeIndex = targetIndex >= 0 && targetIndex < impls.length ? targetIndex : 0;
  state.activeTargetIndex = safeIndex;
  const impl = impls[safeIndex];
  const cmdEl = document.getElementById('detail-cli-command');
  const copyBtn = document.getElementById('copy-cli-btn');

  const strings = getLocaleStrings();
  if (cmdEl) {
    cmdEl.textContent = formatImplCliCommand(item, impl);
  }
  const noteEl = document.getElementById('detail-cli-note');
  if (noteEl) {
    noteEl.textContent = isCoreContractImpl(impl)
      ? strings.detailCliNoteCore
      : strings.detailCliNoteCli;
  }

  if (copyBtn) {
    copyBtn.textContent = strings.detailCopy;
    copyBtn.removeAttribute('data-state');
  }

  for (const pill of document.querySelectorAll('#detail-target-picker .mk-pill')) {
    pill.setAttribute('aria-pressed', String(Number(pill.dataset.index) === safeIndex));
  }

  for (const row of document.querySelectorAll('#detail-matrix-body tr')) {
    row.setAttribute('data-selected', String(Number(row.dataset.index) === safeIndex));
  }
}

function renderAiRow(label, entries) {
  const strings = getLocaleStrings();
  const listItems = (entries && entries.length > 0 ? entries : [strings.detailNoneDoc]).map((text) =>
    el('li', { textContent: text }),
  );
  return el('div', { 'data-scope': 'list-group', 'data-part': 'row', className: 'mk-ai-row' }, [
    el('div', { className: 'mk-ai-label', textContent: label }),
    el('ul', { className: 'mk-ai-bullets' }, listItems),
  ]);
}

function previewSplitHighlight(text, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [{ text, hit: false }];
  const lower = text.toLowerCase();
  const out = [];
  let cursor = 0;
  while (cursor < text.length) {
    const idx = lower.indexOf(q, cursor);
    if (idx === -1) {
      out.push({ text: text.slice(cursor), hit: false });
      break;
    }
    if (idx > cursor) out.push({ text: text.slice(cursor, idx), hit: false });
    out.push({ text: text.slice(idx, idx + q.length), hit: true });
    cursor = idx + q.length;
  }
  return out;
}

function renderDetailPreview(item) {
  const host = document.getElementById('detail-preview');
  if (!host) return;
  host.textContent = '';
  const id = String(item.id || '');

  if (id === '@community/ai-status-card') {
    const states = [
      { key: 'idle', label: 'Idle', latency: '0ms', tokens: '0 tok', tone: 'mk-badge-neutral' },
      { key: 'thinking', label: 'Thinking', latency: '340ms', tokens: '128 tok', tone: 'mk-badge-curated' },
      { key: 'running', label: 'Running', latency: '1.2s', tokens: '542 tok', tone: 'mk-badge-official' },
      { key: 'awaiting-approval', label: 'Awaiting Approval', latency: '1.8s', tokens: '790 tok', tone: 'mk-badge-community' },
      { key: 'completed', label: 'Completed', latency: '2.4s', tokens: '1,024 tok', tone: 'mk-badge-preview' },
      { key: 'failed', label: 'Failed', latency: '0.9s', tokens: '210 tok', tone: 'mk-badge-experimental' },
    ];
    let current = states[3];
    const controls = el('div', { className: 'mk-preview-controls', role: 'group', 'aria-label': 'Agent state' });
    const badge = makeBadge(current.label, current.tone);
    const meta = el('span', { className: 'mk-preview-card-meta', textContent: `${current.latency} · ${current.tokens}` });
    const actions = el('div', { className: 'mk-preview-actions' });
    const note = el('p', { className: 'mk-preview-output', textContent: 'Tool request: apply_patch("src/modal.css")' });

    const sync = () => {
      badge.textContent = current.label;
      badge.className = current.tone;
      meta.textContent = `${current.latency} · ${current.tokens}`;
      actions.hidden = current.key !== 'awaiting-approval';
      note.textContent =
        current.key === 'awaiting-approval'
          ? 'Tool request: apply_patch("src/modal.css") — waiting for human approval.'
          : current.key === 'completed'
            ? 'Run finished cleanly with zero errors.'
            : current.key === 'failed'
              ? 'Run aborted by user or timeout.'
              : `Agent status: ${current.label}.`;
      for (const b of controls.querySelectorAll('button')) {
        b.setAttribute('aria-pressed', String(b.dataset.stateKey === current.key));
      }
    };

    for (const s of states) {
      controls.appendChild(
        el('button', {
          type: 'button',
          className: 'mk-pill',
          'data-state-key': s.key,
          'aria-pressed': String(s.key === current.key),
          textContent: s.label,
          onClick: () => {
            current = s;
            sync();
          },
        }),
      );
    }

    actions.append(
      el('button', {
        type: 'button',
        'data-scope': 'button',
        'data-part': 'root',
        'data-variant': 'primary',
        'data-size': 'sm',
        textContent: 'Approve',
        onClick: () => {
          current = states[4];
          sync();
        },
      }),
      el('button', {
        type: 'button',
        'data-scope': 'button',
        'data-part': 'root',
        'data-variant': 'surface',
        'data-size': 'sm',
        textContent: 'Cancel',
        onClick: () => {
          current = states[5];
          sync();
        },
      }),
    );

    const card = el('div', { className: 'mk-preview-card' }, [
      el('div', { className: 'mk-preview-card-head' }, [
        el('span', { className: 'mk-preview-card-title', textContent: 'Release Guard Agent' }),
        badge,
      ]),
      note,
      el('div', { className: 'mk-preview-card-head' }, [meta, actions]),
    ]);
    host.append(controls, card);
    sync();
    return;
  }

  if (id === '@monok/highlight-match' || id === '@community/search-snippet-card') {
    const sampleText = 'Zero-DOM ES2022 state machines shared across React, Vue, Angular, RN, and mini-programs.';
    const input = el('input', {
      type: 'search',
      className: 'mk-preview-input',
      value: 'React',
      'aria-label': 'Highlight query',
      placeholder: 'Type query to highlight...',
    });
    const out = el('p', { className: 'mk-preview-output' });
    const update = () => {
      out.textContent = '';
      for (const seg of previewSplitHighlight(sampleText, input.value)) {
        out.appendChild(
          seg.hit
            ? el('mark', { className: 'mk-preview-mark', textContent: seg.text })
            : document.createTextNode(seg.text),
        );
      }
    };
    input.addEventListener('input', update);
    update();
    host.append(
      el('div', { className: 'mk-preview-input-row' }, [input]),
      el('div', { className: 'mk-preview-card' }, [
        el('div', { className: 'mk-preview-card-meta', textContent: 'https://monok-ui.github.io/learn/headless-core' }),
        out,
      ]),
    );
    return;
  }

  if (id === '@monok/hsts-header') {
    const input = el('input', {
      type: 'text',
      className: 'mk-preview-input',
      value: 'max-age=31536000; includeSubDomains; preload',
      'aria-label': 'HSTS header',
    });
    const badge = makeBadge('Preload Eligible', 'mk-badge-preview');
    const note = el('span', { className: 'mk-preview-card-meta' });
    const evaluate = () => {
      const raw = input.value;
      if (/[\x00-\x1f\x7f]/.test(raw) || !raw.trim()) {
        badge.textContent = 'Invalid HSTS';
        badge.className = 'mk-badge-experimental';
        note.textContent = 'Empty or contains control characters';
        return;
      }
      let age = null;
      let inc = false;
      let pre = false;
      let bad = false;
      const seen = new Set();
      for (const part of raw.split(';')) {
        const p = part.trim();
        if (!p) continue;
        const eq = p.indexOf('=');
        const k = (eq === -1 ? p : p.slice(0, eq)).trim().toLowerCase();
        if (!k || seen.has(k)) { bad = true; break; }
        seen.add(k);
        if (k === 'max-age') {
          let v = eq === -1 ? '' : p.slice(eq + 1).trim();
          if (v.length >= 2 && v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1);
          if (!/^\d+$/.test(v)) { bad = true; break; }
          age = Number(v);
        } else if (k === 'includesubdomains') {
          if (eq !== -1) { bad = true; break; }
          inc = true;
        } else if (k === 'preload') {
          if (eq !== -1) { bad = true; break; }
          pre = true;
        }
      }
      if (bad || age === null) {
        badge.textContent = 'Invalid HSTS';
        badge.className = 'mk-badge-experimental';
        note.textContent = 'Requires valid unique max-age directive';
      } else if (age >= 31536000 && inc && pre) {
        badge.textContent = `Preload (${age}s)`;
        badge.className = 'mk-badge-preview';
        note.textContent = 'Meets RFC 6797 + preload requirements';
      } else {
        badge.textContent = `Active (${age}s)`;
        badge.className = 'mk-badge-official';
        note.textContent = 'Missing >= 31536000s, includeSubDomains, or preload';
      }
    };
    input.addEventListener('input', evaluate);
    evaluate();
    host.append(
      el('div', { className: 'mk-preview-input-row' }, [input]),
      el('div', { className: 'mk-preview-card' }, [
        el('div', { className: 'mk-preview-card-head' }, [badge, note]),
      ]),
    );
    return;
  }

  if (id === '@monok/accept-language') {
    const supported = ['en', 'zh-CN', 'zh-TW', 'ar'];
    const input = el('input', {
      type: 'text',
      className: 'mk-preview-input',
      value: 'zh-TW, zh;q=0.8, en;q=0.6',
      'aria-label': 'Accept-Language header',
    });
    const badge = makeBadge('zh-TW', 'mk-badge-preview');
    const note = el('span', { className: 'mk-preview-card-meta', textContent: `Supported: ${supported.join(', ')}` });
    const evaluate = () => {
      const weights = [];
      const excl = new Set();
      input.value.split(',').forEach((raw, order) => {
        const parts = raw.trim().split(';');
        const tag = (parts[0] || '').trim().toLowerCase();
        if (!tag) return;
        let q = 1;
        for (let i = 1; i < parts.length; i += 1) {
          const kv = parts[i].trim().split('=');
          if (kv[0] && kv[0].trim().toLowerCase() === 'q' && kv[1] !== undefined) {
            const n = Number(kv[1].trim());
            if (!Number.isNaN(n) && n >= 0 && n <= 1) q = n;
          }
        }
        if (q === 0) excl.add(tag);
        else weights.push({ tag, q, order });
      });
      let best = null;
      let bestScore = [-1, -1, Infinity];
      for (const cand of supported) {
        const lower = cand.toLowerCase();
        const prefixes = lower.split('-').map((_, i, arr) => arr.slice(0, i + 1).join('-'));
        if (prefixes.some((p) => excl.has(p))) continue;
        for (const w of weights) {
          const matchLen = w.tag === '*' ? 0 : (lower === w.tag || lower.startsWith(`${w.tag}-`) ? w.tag.length : -1);
          if (matchLen < 0) continue;
          if (
            w.q > bestScore[0] ||
            (w.q === bestScore[0] && matchLen > bestScore[1]) ||
            (w.q === bestScore[0] && matchLen === bestScore[1] && w.order < bestScore[2])
          ) {
            bestScore = [w.q, matchLen, w.order];
            best = cand;
          }
        }
      }
      badge.textContent = best || 'No match';
      badge.className = best ? 'mk-badge-preview' : 'mk-badge-experimental';
    };
    input.addEventListener('input', evaluate);
    evaluate();
    host.append(
      el('div', { className: 'mk-preview-input-row' }, [input]),
      el('div', { className: 'mk-preview-card' }, [
        el('div', { className: 'mk-preview-card-head' }, [badge, note]),
      ]),
    );
    return;
  }

  if (id === '@monok/skeleton-a11y') {
    let decorative = true;
    const toggleBtn = el('button', {
      type: 'button',
      className: 'mk-pill',
      'aria-pressed': 'true',
      textContent: 'Decorative (aria-hidden)',
    });
    const out = el('code', { className: 'mk-cli-code', textContent: 'aria-hidden="true"' });
    toggleBtn.addEventListener('click', () => {
      decorative = !decorative;
      toggleBtn.setAttribute('aria-pressed', String(decorative));
      toggleBtn.textContent = decorative ? 'Decorative (aria-hidden)' : 'Semantic status (role="status")';
      out.textContent = decorative ? 'aria-hidden="true"' : 'role="status" aria-busy="true" aria-label="Loading"';
    });
    host.append(
      el('div', { className: 'mk-preview-controls' }, [toggleBtn]),
      el('div', { className: 'mk-preview-card' }, [out]),
    );
    return;
  }

  if (id === '@monok/kbd-chord' || id === '@community/shortcut-hint-row') {
    host.appendChild(
      el('div', { className: 'mk-preview-card' }, [
        el('div', { className: 'mk-preview-card-head' }, [
          el('span', { className: 'mk-preview-card-title', textContent: 'Open Command Palette' }),
          el('div', { className: 'mk-preview-kbd-row' }, [
            el('kbd', { className: 'mk-shortcut-kbd', textContent: 'Ctrl' }),
            el('span', { textContent: '+' }),
            el('kbd', { className: 'mk-shortcut-kbd', textContent: 'K' }),
          ]),
        ]),
      ]),
    );
    return;
  }

  if (id === '@monok/vary-header') {
    const input = el('input', {
      type: 'text',
      className: 'mk-preview-input',
      value: 'Accept-Encoding, origin, Origin',
      'aria-label': 'Vary header',
    });
    const badge = makeBadge('accept-encoding, origin', 'mk-badge-preview');
    const evaluate = () => {
      const raw = input.value;
      if (/[\x00-\x1f\x7f]/.test(raw)) {
        badge.textContent = 'Invalid Vary';
        badge.className = 'mk-badge-experimental';
        return;
      }
      const seen = new Set();
      const out = [];
      let star = false;
      let bad = false;
      for (const part of raw.split(',')) {
        const tok = part.trim();
        if (!tok) continue;
        if (tok === '*') { star = true; continue; }
        if (!/^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/.test(tok)) { bad = true; break; }
        const lower = tok.toLowerCase();
        if (!seen.has(lower)) { seen.add(lower); out.push(lower); }
      }
      if (bad) {
        badge.textContent = 'Invalid Vary';
        badge.className = 'mk-badge-experimental';
      } else if (star) {
        badge.textContent = 'Vary: *';
        badge.className = 'mk-badge-experimental';
      } else {
        badge.textContent = out.length ? `Vary: ${out.join(', ')}` : 'Vary: (none)';
        badge.className = 'mk-badge-preview';
      }
    };
    input.addEventListener('input', evaluate);
    evaluate();
    host.append(el('div', { className: 'mk-preview-input-row' }, [input]), el('div', { className: 'mk-preview-card' }, [badge]));
    return;
  }

  if (id === '@monok/download-trigger') {
    const input = el('input', {
      type: 'text',
      className: 'mk-preview-input',
      value: '../../quarterly:report?.csv',
      'aria-label': 'Download filename',
    });
    const out = el('code', { className: 'mk-cli-code' });
    const evaluate = () => {
      const clean = input.value
        .replace(/[\x00-\x1f\x7f\\/:*?"<>|]/g, '-')
        .replace(/\.{2,}/g, '')
        .replace(/-{2,}/g, '-')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/^[-.\s]+/, '')
        .replace(/[-.\s]+$/, '');
      const reserved = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$/i.test(clean);
      out.textContent = !clean || reserved ? 'download.txt' : clean.slice(0, 128);
    };
    input.addEventListener('input', evaluate);
    evaluate();
    host.append(el('div', { className: 'mk-preview-input-row' }, [input]), el('div', { className: 'mk-preview-card' }, [out]));
    return;
  }

  if (id === '@monok/content-encoding') {
    const supported = ['br', 'gzip', 'identity'];
    const input = el('input', {
      type: 'text',
      className: 'mk-preview-input',
      value: 'gzip;q=0.8, br;q=1.0',
      'aria-label': 'Accept-Encoding header',
    });
    const badge = makeBadge('br', 'mk-badge-preview');
    const evaluate = () => {
      const raw = input.value;
      if (/[\r\n\0\x7f]/.test(raw)) { badge.textContent = 'Invalid header'; badge.className = 'mk-badge-experimental'; return; }
      if (!raw.trim()) { badge.textContent = 'identity'; badge.className = 'mk-badge-preview'; return; }
      const weights = new Map();
      for (const part of raw.split(',')) {
        const segs = part.trim().split(';');
        const c = (segs[0] || '').trim().toLowerCase();
        if (!/^(?:\*|[a-z0-9-]+)$/.test(c)) continue;
        let q = 1;
        for (let i = 1; i < segs.length; i += 1) {
          const kv = segs[i].trim().split('=');
          if (kv[0] && kv[0].trim().toLowerCase() === 'q' && kv[1] !== undefined) {
            const n = Number(kv[1].trim());
            if (!Number.isNaN(n) && n >= 0 && n <= 1) q = n;
          }
        }
        weights.set(c, q);
      }
      let best = null;
      let bestQ = -1;
      const wild = weights.get('*');
      for (const cand of supported) {
        const eff = weights.has(cand) ? weights.get(cand) : (wild !== undefined ? wild : (cand === 'identity' ? 0.0001 : 0));
        if (eff > 0 && eff > bestQ) { bestQ = eff; best = cand; }
      }
      badge.textContent = best || '406 Not Acceptable';
      badge.className = best ? 'mk-badge-preview' : 'mk-badge-experimental';
    };
    input.addEventListener('input', evaluate);
    evaluate();
    host.append(el('div', { className: 'mk-preview-input-row' }, [input]), el('div', { className: 'mk-preview-card' }, [badge]));
    return;
  }

  if (id === '@monok/csp-policy') {
    const input = el('input', {
      type: 'text',
      className: 'mk-preview-input',
      value: "default-src 'self'; script-src 'self' 'unsafe-inline'",
      'aria-label': 'CSP header',
    });
    const badge = makeBadge('Findings', 'mk-badge-experimental');
    const note = el('span', { className: 'mk-preview-card-meta' });
    const evaluate = () => {
      const raw = input.value;
      const flags = [];
      if (/unsafe-inline/i.test(raw)) flags.push('unsafe-inline');
      if (/unsafe-eval/i.test(raw)) flags.push('unsafe-eval');
      if (/\bscript-src[^;]*\*/i.test(raw)) flags.push('wildcard *');
      if (/\bscript-src[^;]*data:/i.test(raw)) flags.push('data:');
      if (flags.length === 0 && raw.trim()) {
        badge.textContent = 'Strict CSP';
        badge.className = 'mk-badge-preview';
        note.textContent = 'No unsafe script-src flags detected';
      } else {
        badge.textContent = flags.length ? `${flags.length} finding(s)` : 'Empty';
        badge.className = 'mk-badge-experimental';
        note.textContent = flags.join(', ') || 'Enter a Content-Security-Policy header';
      }
    };
    input.addEventListener('input', evaluate);
    evaluate();
    host.append(
      el('div', { className: 'mk-preview-input-row' }, [input]),
      el('div', { className: 'mk-preview-card' }, [el('div', { className: 'mk-preview-card-head' }, [badge, note])]),
    );
    return;
  }

  if (id === '@monok/safe-origin') {
    const input = el('input', {
      type: 'text',
      className: 'mk-preview-input',
      value: 'https://app.example.com',
      'aria-label': 'Origin to validate',
    });
    const badge = makeBadge('Allowed', 'mk-badge-preview');
    const note = el('span', { className: 'mk-preview-card-meta', textContent: 'Allowlist: https://app.example.com' });
    const evaluate = () => {
      const val = input.value.trim().toLowerCase();
      const ok = val === 'https://app.example.com' || val === 'https://app.example.com:443';
      badge.textContent = ok ? 'Allowed' : 'Blocked';
      badge.className = ok ? 'mk-badge-preview' : 'mk-badge-experimental';
    };
    input.addEventListener('input', evaluate);
    evaluate();
    host.append(
      el('div', { className: 'mk-preview-input-row' }, [input]),
      el('div', { className: 'mk-preview-card' }, [el('div', { className: 'mk-preview-card-head' }, [badge, note])]),
    );
    return;
  }

  if (id === '@monok/range-header') {
    const total = 1024;
    const input = el('input', {
      type: 'text',
      className: 'mk-preview-input',
      value: 'bytes=0-99',
      'aria-label': 'Byte range header',
    });
    const badge = makeBadge('bytes 0-99/1024', 'mk-badge-preview');
    const evaluate = () => {
      const m = /^bytes=(\d*)-(\d*)$/i.exec(input.value.trim());
      if (!m || (!m[1] && !m[2])) { badge.textContent = 'Invalid range'; badge.className = 'mk-badge-experimental'; return; }
      let start = m[1] ? Number(m[1]) : Math.max(0, total - Number(m[2]));
      let end = m[1] ? (m[2] ? Math.min(Number(m[2]), total - 1) : total - 1) : total - 1;
      if (start > end || start >= total || Number.isNaN(start) || Number.isNaN(end)) {
        badge.textContent = '416 Out of bounds';
        badge.className = 'mk-badge-experimental';
      } else {
        badge.textContent = `bytes ${start}-${end}/${total} (${end - start + 1}B)`;
        badge.className = 'mk-badge-preview';
      }
    };
    input.addEventListener('input', evaluate);
    evaluate();
    host.append(el('div', { className: 'mk-preview-input-row' }, [input]), el('div', { className: 'mk-preview-card' }, [badge]));
    return;
  }

  if (id === '@monok/http-status') {
    const input = el('input', {
      type: 'number',
      className: 'mk-preview-input',
      value: '429',
      min: '100',
      max: '599',
      'aria-label': 'HTTP status code',
    });
    const badge = makeBadge('429 (4xx) · Retryable', 'mk-badge-experimental');
    const evaluate = () => {
      const code = Number(input.value);
      if (!Number.isInteger(code) || code < 100 || code > 599) {
        badge.textContent = 'Invalid status';
        badge.className = 'mk-badge-experimental';
        return;
      }
      const cls = `${Math.floor(code / 100)}xx`;
      const retry = [408, 425, 429, 500, 502, 503, 504].includes(code);
      badge.textContent = `${code} (${cls})${retry ? ' · Retryable' : ''}`;
      badge.className = code >= 200 && code < 300 ? 'mk-badge-preview' : (code >= 400 ? 'mk-badge-experimental' : 'mk-badge-official');
    };
    input.addEventListener('input', evaluate);
    evaluate();
    host.append(el('div', { className: 'mk-preview-input-row' }, [input]), el('div', { className: 'mk-preview-card' }, [badge]));
    return;
  }

  if (id === '@community/changelog-release-card') {
    host.appendChild(
      el('div', { className: 'mk-preview-card' }, [
        el('div', { className: 'mk-preview-card-head' }, [
          makeBadge('v0.2.0', 'mk-badge-official'),
          el('span', { className: 'mk-preview-card-meta', textContent: '2026-12-26' }),
        ]),
        el('span', { className: 'mk-preview-card-title', textContent: 'Inline marketplace previews & in-page detail view' }),
        el('p', { className: 'mk-preview-output', textContent: 'Browse live mini-previews directly in the catalog grid and test interactive sandboxes without popup overlays.' }),
      ]),
    );
    return;
  }

  // Universal live design-pack card preview for every other artifact
  const packAttr =
    item.designPack === '@monok/editorial'
      ? 'editorial'
      : item.designPack === '@monok/liquid-glass'
        ? 'glass'
        : 'solid';
  let clicked = false;
  const statusPill = makeBadge(formatPackLabel(item.designPack), 'mk-badge-neutral');
  const demoBtn = el('button', {
    type: 'button',
    'data-scope': 'button',
    'data-part': 'root',
    'data-variant': 'primary',
    'data-size': 'sm',
    textContent: 'Try interaction',
    onClick: () => {
      clicked = !clicked;
      demoBtn.textContent = clicked ? 'Active ✓' : 'Try interaction';
      statusPill.textContent = clicked ? 'Triggered' : formatPackLabel(item.designPack);
      statusPill.className = clicked ? 'mk-badge-preview' : 'mk-badge-neutral';
    },
  });
  host.appendChild(
    el('div', {
      className: `mk-pack-preview${packAttr === 'glass' ? ' mk-pack-preview-glass' : ''}`,
      'data-mk-design': packAttr,
      'data-mk-preset': 'crisp',
      'data-mk-mode': document.documentElement.getAttribute('data-mk-mode') || 'light',
    }, [
      el('div', { className: 'mk-pack-sample-box', 'data-scope': 'card', 'data-part': 'root' }, [
        el('div', { style: 'display:flex;flex-direction:column;gap:4px;min-width:0;' }, [
          el('span', { className: 'mk-pack-sample-title', textContent: item.name }),
          el('span', { className: 'mk-preview-card-meta', textContent: summarizeTargets(item.implementations) }),
        ]),
        el('div', { className: 'mk-preview-actions' }, [statusPill, demoBtn]),
      ]),
    ]),
  );
}

function getFocusableElements(container) {
  if (!container) return [];
  const selector = [
    'button:not([disabled])',
    'a[href]',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(', ');
  const candidates = container.querySelectorAll(selector);
  const result = [];
  for (const node of candidates) {
    if (!(node instanceof HTMLElement)) continue;
    if (node.hidden || node.closest('[hidden]')) continue;
    if (node.getAttribute('aria-hidden') === 'true') continue;
    if (node.getAttribute('disabled') !== null) continue;
    result.push(node);
  }
  return result;
}

function trapFocusInModal(modal, event) {
  if (!modal || modal.hidden || event.key !== 'Tab') return;
  const content = modal.querySelector('[data-part="content"]') || modal;
  const focusable = getFocusableElements(content);
  if (focusable.length === 0) {
    event.preventDefault();
    if (content instanceof HTMLElement) content.focus();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;
  if (event.shiftKey) {
    if (!content.contains(active) || active === first || active === content) {
      event.preventDefault();
      last.focus();
    }
  } else if (!content.contains(active) || active === last) {
    event.preventDefault();
    first.focus();
  }
}

function openModalBackdrop(backdrop) {
  if (!backdrop) return;
  state.lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  backdrop.hidden = false;
  backdrop.setAttribute('aria-hidden', 'false');
  const content = backdrop.querySelector('[data-part="content"]');
  if (content) {
    content.setAttribute('data-phase', 'open');
  }
  document.body.classList.add('mk-modal-open');
  const closeBtn = backdrop.querySelector('.mk-close-btn');
  if (closeBtn instanceof HTMLElement) {
    closeBtn.focus();
  } else if (content instanceof HTMLElement) {
    content.focus();
  }
}

function closeModalBackdrop(backdrop) {
  if (!backdrop || backdrop.hidden) return;
  const content = backdrop.querySelector('[data-part="content"]');
  if (content) {
    content.setAttribute('data-phase', 'closed');
  }
  backdrop.hidden = true;
  backdrop.setAttribute('aria-hidden', 'true');

  const anyOpen =
    !document.getElementById('detail-modal')?.hidden ||
    !document.getElementById('request-modal')?.hidden ||
    !document.getElementById('shortcuts-modal')?.hidden;
  if (!anyOpen) {
    document.body.classList.remove('mk-modal-open');
  }
  if (
    state.lastFocused &&
    state.lastFocused.isConnected !== false &&
    typeof state.lastFocused.focus === 'function'
  ) {
    state.lastFocused.focus();
    state.lastFocused = null;
  }
}

function closeDetailView(options = {}) {
  const detailView = document.getElementById('detail-view');
  const catalogView = document.getElementById('catalog-view');
  if (!detailView || detailView.hidden) return;
  detailView.hidden = true;
  if (catalogView) catalogView.hidden = false;
  state.activeItem = null;
  if (options.updateHash !== false) {
    try {
      if (window.location.hash.startsWith('#item=')) {
        window.history.pushState(null, '', `${window.location.pathname}${window.location.search}`);
      }
    } catch {
      // Ignore history restrictions on file://.
    }
  }
  window.scrollTo({ top: state.catalogScrollY || 0, behavior: 'auto' });
  if (
    state.lastFocused &&
    state.lastFocused.isConnected !== false &&
    typeof state.lastFocused.focus === 'function'
  ) {
    state.lastFocused.focus();
    state.lastFocused = null;
  }
}

function openDetailModal(item, options = {}) {
  const detailView = document.getElementById('detail-view');
  const catalogView = document.getElementById('catalog-view');
  const badgesEl = document.getElementById('detail-badges');
  const titleEl = document.getElementById('detail-title');
  const metaEl = document.getElementById('detail-meta');
  const summaryEl = document.getElementById('detail-summary');
  const manifestLink = document.getElementById('detail-manifest-link');
  const pickerEl = document.getElementById('detail-target-picker');
  const aiListEl = document.getElementById('detail-ai-list');
  const matrixBody = document.getElementById('detail-matrix-body');

  if (!detailView || !badgesEl || !titleEl || !metaEl || !summaryEl || !pickerEl || !aiListEl || !matrixBody) {
    return;
  }

  const wasOpen = !detailView.hidden;
  if (!wasOpen) {
    state.catalogScrollY = window.scrollY || 0;
    state.lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }
  state.activeItem = item;
  const tier = getItemTier(item);

  badgesEl.textContent = '';
  badgesEl.appendChild(makeBadge(TIER_LABELS[tier] || tier, `mk-badge-${tier}`));
  if (item.designPack) {
    badgesEl.appendChild(makeBadge(formatPackLabel(item.designPack), 'mk-badge-neutral'));
  }
  if (item.kind === 'native-service') {
    badgesEl.appendChild(makeBadge('Native Service', 'mk-badge-neutral'));
  }
  for (const cat of inferCategories(item)) {
    const label = CATEGORY_LABELS[cat];
    if (label) badgesEl.appendChild(makeBadge(label, 'mk-badge-neutral'));
  }
  badgesEl.appendChild(makeBadge(item.license || 'MIT', 'mk-badge-neutral'));

  titleEl.textContent = item.name;
  const metaParts = [item.id, `v${item.version}`];
  if (item.author) metaParts.push(`by ${item.author}`);
  if (item.behaviorContract?.id) {
    metaParts.push(`contract ${item.behaviorContract.id}@${item.behaviorContract.version}`);
  }
  metaEl.textContent = metaParts.join(' · ');
  summaryEl.textContent = item.ai?.summary || '';

  if (manifestLink) {
    manifestLink.setAttribute(
      'href',
      item.manifestPath ? `../registry/${item.manifestPath}` : '../registry/index.json',
    );
  }

  const strings = getLocaleStrings();
  renderDetailPreview(item);

  aiListEl.textContent = '';
  aiListEl.append(
    renderAiRow(strings.detailUseWhen, item.ai?.useWhen),
    renderAiRow(strings.detailAvoidWhen, item.ai?.avoidWhen),
    renderAiRow(strings.detailComposition, item.ai?.composition),
  );

  pickerEl.textContent = '';
  matrixBody.textContent = '';

  const impls = item.implementations || [];
  const hasFallback = impls.some((impl) => Boolean(impl.fallback && String(impl.fallback).trim()));
  const matrixTable = document.getElementById('detail-matrix-table');
  if (matrixTable) {
    matrixTable.setAttribute('data-hide-fallback', hasFallback ? 'false' : 'true');
  }
  const dupCounts = getTargetDuplicateCounts(impls);
  let initialIndex = 0;
  if (state.framework !== 'all') {
    const matchedIndex = impls.findIndex(
      (impl) => !isCoreContractImpl(impl) && impl.target?.framework === state.framework,
    );
    const fallbackIndex = impls.findIndex((impl) => impl.target?.framework === state.framework);
    if (matchedIndex !== -1) initialIndex = matchedIndex;
    else if (fallbackIndex !== -1) initialIndex = fallbackIndex;
  }

  impls.forEach((impl, idx) => {
    const fw = impl.target?.framework || '—';
    const plat = formatImplPlatformLabel(impl);
    const renderer = impl.target?.renderer;
    const isCore = isCoreContractImpl(impl);
    const isDup = (dupCounts.get(getTargetKey(impl)) || 0) > 1;
    const maturity = impl.maturity || 'experimental';
    const nativeRebuild = Boolean(impl.requiresNativeRebuild);
    const pkgSubpath = impl.package?.subpath
      ? `/${impl.package.subpath.replace(/^\.\//, '')}`
      : '';
    const fwCellLabel = isCore ? 'Core (ES2022)' : formatFrameworkLabel(fw);
    const fwCellSub = isCore
      ? (impl.package?.name ? `${impl.package.name}${pkgSubpath}` : (impl.id || ''))
      : [renderer, isDup ? impl.id : ''].filter(Boolean).join(' · ');

    const pill = el('button', {
      type: 'button',
      className: 'mk-pill',
      'data-index': idx,
      'aria-pressed': String(idx === initialIndex),
      textContent: formatImplPickerLabel(impl, dupCounts),
      onClick: () => updateCliSelection(item, idx),
    });
    pickerEl.appendChild(pill);

    const row = el(
      'tr',
      {
        'data-index': idx,
        'data-selected': String(idx === initialIndex),
        onClick: () => updateCliSelection(item, idx),
      },
      [
        el('td', {}, [
          document.createTextNode(fwCellLabel),
          fwCellSub ? el('span', { className: 'mk-cell-sub', textContent: fwCellSub }) : null,
        ]),
        el('td', { className: 'mk-cell-mono', textContent: plat }),
        el('td', { className: 'mk-cell-mono', textContent: impl.distribution || '—' }),
        el('td', {}, [
          makeBadge(
            maturity === 'stable'
              ? strings.detailMaturityStable
              : maturity === 'preview'
                ? strings.detailMaturityPreview
                : strings.detailMaturityExperimental,
            maturity === 'preview' || maturity === 'stable'
              ? 'mk-badge-preview'
              : 'mk-badge-experimental',
          ),
        ]),
        el('td', {}, [
          makeBadge(
            nativeRebuild ? strings.detailYes : strings.detailNo,
            nativeRebuild ? 'mk-badge-experimental' : 'mk-badge-neutral',
          ),
        ]),
        el('td', {
          className: 'mk-cell-fallback mk-col-fallback',
          textContent: impl.fallback || '—',
        }),
      ],
    );
    matrixBody.appendChild(row);
  });

  updateCliSelection(item, initialIndex);
  const copyAiBtn = document.getElementById('copy-ai-context-btn');
  if (copyAiBtn) {
    copyAiBtn.textContent = getLocaleStrings().copyAiContext;
    copyAiBtn.removeAttribute('data-state');
  }
  syncDetailNavButtons();
  if (catalogView) catalogView.hidden = true;
  detailView.hidden = false;
  if (options.updateHash !== false) {
    try {
      const nextHash = `#item=${encodeURIComponent(item.id)}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', `${window.location.pathname}${window.location.search}${nextHash}`);
      }
    } catch {
      // Ignore history restrictions on file://.
    }
  }
  if (!wasOpen && options.focusModal !== false) {
    window.scrollTo({ top: 0, behavior: 'auto' });
    const panel = detailView.querySelector('.mk-detail-panel');
    if (panel instanceof HTMLElement) panel.focus();
  }
}

function navigateDetailModal(delta) {
  const detailView = document.getElementById('detail-view');
  if (!detailView || detailView.hidden || !state.activeItem) return;
  const list = getFilteredItems();
  if (list.length <= 1) return;
  const currentIdx = list.findIndex((entry) => entry.id === state.activeItem.id);
  const startIdx = currentIdx >= 0 ? currentIdx : 0;
  const nextIdx = (startIdx + delta + list.length) % list.length;
  const nextItem = list[nextIdx];
  if (nextItem) {
    openDetailModal(nextItem, { focusModal: false });
  }
}

async function copyTextToClipboard(text) {
  let copied = false;
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      copied = false;
    }
  }

  if (!copied) {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.insetInlineStart = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      copied = document.execCommand('copy');
      textarea.remove();
    } catch {
      copied = false;
    }
  }

  return copied;
}

function buildAiContextSnippet(item, targetIndex) {
  const impls = Array.isArray(item.implementations) ? item.implementations : [];
  const safeIndex = targetIndex >= 0 && targetIndex < impls.length ? targetIndex : 0;
  const activeImpl = impls[safeIndex];
  const targets = impls
    .map((impl) => {
      if (isCoreContractImpl(impl)) {
        const subpath = impl.package?.subpath ? impl.package.subpath.replace(/^\.\//, '') : '';
        return subpath ? `core/${subpath}` : 'core/universal';
      }
      const fw = impl.target?.framework || 'unknown';
      const plat = impl.target?.platform || 'unknown';
      return `${fw}/${plat}`;
    })
    .filter((entry, idx, arr) => arr.indexOf(entry) === idx);
  const cliCommand = formatImplCliCommand(item, activeImpl);
  const useWhen = Array.isArray(item.ai?.useWhen) && item.ai.useWhen.length > 0
    ? item.ai.useWhen.join('; ')
    : 'Not specified';
  const avoidWhen = Array.isArray(item.ai?.avoidWhen) && item.ai.avoidWhen.length > 0
    ? item.ai.avoidWhen.join('; ')
    : 'Not specified';

  return [
    `id: ${item.id}`,
    `name: ${item.name}`,
    `designPack: ${item.designPack || 'core/native-service'}`,
    `useWhen: ${useWhen}`,
    `avoidWhen: ${avoidWhen}`,
    `targets: ${targets.length > 0 ? targets.join(', ') : 'none'}`,
    `install: ${cliCommand}`,
  ].join('\n');
}

async function copyCliCommand() {
  const cmdEl = document.getElementById('detail-cli-command');
  const copyBtn = document.getElementById('copy-cli-btn');
  const text = cmdEl?.textContent?.trim();
  if (!text || !copyBtn) return;

  const copied = await copyTextToClipboard(text);
  const strings = getLocaleStrings();
  if (copied) {
    copyBtn.textContent = strings.detailCopied;
    copyBtn.setAttribute('data-state', 'completed');
    showToast(strings.copyAiContextToast ? 'Install command copied to clipboard' : 'Copied', 'success');
    if (state.copyTimer) window.clearTimeout(state.copyTimer);
    state.copyTimer = window.setTimeout(() => {
      copyBtn.textContent = getLocaleStrings().detailCopy;
      copyBtn.removeAttribute('data-state');
    }, 1800);
  } else {
    showToast('Select the command manually to copy', 'error');
  }
}

async function copyAiContext() {
  const item = state.activeItem;
  const btn = document.getElementById('copy-ai-context-btn');
  if (!item || !btn) return;

  const strings = getLocaleStrings();
  const snippet = buildAiContextSnippet(item, state.activeTargetIndex);
  const copied = await copyTextToClipboard(snippet);

  if (copied) {
    btn.textContent = strings.copyAiContextDone;
    btn.setAttribute('data-state', 'completed');
    showToast(strings.copyAiContextToast, 'success');
    if (state.aiCopyTimer) window.clearTimeout(state.aiCopyTimer);
    state.aiCopyTimer = window.setTimeout(() => {
      btn.textContent = getLocaleStrings().copyAiContext;
      btn.removeAttribute('data-state');
    }, 1800);
  } else {
    showToast(strings.copyAiContextError, 'error');
  }
}

async function copyFilterLink() {
  const btn = document.getElementById('copy-filter-link-btn');
  if (!btn) return;
  syncFiltersToUrl();
  const strings = getLocaleStrings();
  let url = '';
  try {
    url = window.location.href;
  } catch {
    url = '';
  }
  const copied = url ? await copyTextToClipboard(url) : false;
  if (copied) {
    btn.textContent = strings.copyLinkDone;
    btn.setAttribute('data-state', 'completed');
    showToast(strings.copyLinkToast, 'success');
    if (state.linkCopyTimer) window.clearTimeout(state.linkCopyTimer);
    state.linkCopyTimer = window.setTimeout(() => {
      btn.textContent = getLocaleStrings().copyLink;
      btn.removeAttribute('data-state');
    }, 1800);
  } else {
    showToast(strings.copyLinkError, 'error');
  }
}

function exportFilteredJson() {
  const btn = document.getElementById('export-filtered-json-btn');
  const strings = getLocaleStrings();
  try {
    const filtered = getFilteredItems();
    const payload = {
      exportedAt: new Date().toISOString(),
      filters: {
        q: state.query || null,
        category: state.category,
        framework: state.framework,
        pack: state.pack,
        tier: state.tier,
        maturity: state.maturity,
        communityOnly: state.communityOnly,
        nativeOnly: state.nativeOnly,
        sort: state.sort,
      },
      count: filtered.length,
      items: filtered,
    };
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    try {
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'monok-filtered-registry.json';
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } finally {
      URL.revokeObjectURL(url);
    }
    if (btn) {
      btn.textContent = strings.exportJsonDone;
      btn.setAttribute('data-state', 'completed');
      if (state.exportJsonTimer) window.clearTimeout(state.exportJsonTimer);
      state.exportJsonTimer = window.setTimeout(() => {
        btn.textContent = getLocaleStrings().exportJson;
        btn.removeAttribute('data-state');
      }, 1800);
    }
    showToast(strings.exportJsonToast(filtered.length), 'success');
  } catch {
    showToast(strings.exportJsonError, 'error');
  }
}

function resetAllFilters() {
  state.query = '';
  state.category = 'all';
  state.framework = 'all';
  state.pack = 'all';
  state.tier = 'all';
  state.maturity = 'all';
  state.communityOnly = false;
  state.nativeOnly = false;
  state.sort = 'relevance';

  const sortSelect = document.getElementById('sort-select');
  if (sortSelect instanceof HTMLSelectElement) sortSelect.value = 'relevance';

  const communityBtn = document.getElementById('community-filter-btn');
  if (communityBtn) communityBtn.setAttribute('aria-pressed', 'false');

  const nativeBtn = document.getElementById('native-filter-btn');
  if (nativeBtn) nativeBtn.setAttribute('aria-pressed', 'false');

  const input = document.getElementById('search-input');
  const clearBtn = document.getElementById('search-clear');
  const searchKbd = document.getElementById('search-kbd');
  if (input instanceof HTMLInputElement) input.value = '';
  if (clearBtn) clearBtn.hidden = true;
  if (searchKbd) searchKbd.hidden = false;

  for (const pill of document.querySelectorAll('.mk-pill[data-filter]')) {
    pill.setAttribute('aria-pressed', String(pill.getAttribute('data-value') === 'all'));
  }

  syncFiltersToUrl();
  renderCatalog();
}

function bindEvents() {
  // Preset & Mode toggles
  for (const btn of document.querySelectorAll('[data-preset]')) {
    btn.addEventListener('click', () => applyTheme(btn.getAttribute('data-preset'), null));
  }
  for (const btn of document.querySelectorAll('[data-mode]')) {
    btn.addEventListener('click', () => applyTheme(null, btn.getAttribute('data-mode')));
  }
  for (const btn of document.querySelectorAll('[data-dir]')) {
    btn.addEventListener('click', () => applyDirection(btn.getAttribute('data-dir'), true));
  }
  for (const btn of document.querySelectorAll('[data-locale]')) {
    btn.addEventListener('click', () => applyLocale(btn.getAttribute('data-locale'), { syncDir: true }));
  }

  // Search input
  const searchInput = document.getElementById('search-input');
  const searchField = document.getElementById('search-field');
  const searchClear = document.getElementById('search-clear');
  const searchKbd = document.getElementById('search-kbd');

  const syncSearchHint = () => {
    if (!(searchInput instanceof HTMLInputElement)) return;
    const hasText = searchInput.value.trim().length > 0;
    const isFocused = document.activeElement === searchInput;
    if (searchClear) searchClear.hidden = !hasText;
    if (searchKbd) searchKbd.hidden = hasText || isFocused;
  };

  if (searchInput instanceof HTMLInputElement) {
    searchInput.addEventListener('focus', () => {
      searchField?.setAttribute('data-focus', 'true');
      syncSearchHint();
    });
    searchInput.addEventListener('blur', () => {
      searchField?.setAttribute('data-focus', 'false');
      syncSearchHint();
    });
    searchInput.addEventListener('input', () => {
      state.query = searchInput.value.trim();
      syncSearchHint();
      syncFiltersToUrl();
      renderCatalog();
    });
  }

  if (searchClear) {
    searchClear.addEventListener('click', () => {
      if (searchInput instanceof HTMLInputElement) {
        searchInput.value = '';
        searchInput.focus();
      }
      state.query = '';
      syncSearchHint();
      syncFiltersToUrl();
      renderCatalog();
    });
  }

  // Sort selector
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect instanceof HTMLSelectElement) {
    sortSelect.addEventListener('change', () => {
      const next = sortSelect.value;
      state.sort =
        next === 'name' || next === 'targets' || next === 'maturity' ? next : 'relevance';
      syncFiltersToUrl();
      renderCatalog();
    });
  }

  // Filter pills
  for (const pill of document.querySelectorAll('.mk-pill[data-filter]')) {
    pill.addEventListener('click', () => {
      const group = pill.getAttribute('data-filter');
      const value = pill.getAttribute('data-value');
      if (!group || !value) return;

      state[group] = value;
      for (const peer of document.querySelectorAll(`.mk-pill[data-filter="${group}"]`)) {
        peer.setAttribute('aria-pressed', String(peer === pill));
      }
      syncFiltersToUrl();
      renderCatalog();
    });
  }

  // Copy shareable filter link & export filtered JSON
  document.getElementById('copy-filter-link-btn')?.addEventListener('click', copyFilterLink);
  document.getElementById('export-filtered-json-btn')?.addEventListener('click', exportFilteredJson);

  // Reset buttons
  document.getElementById('reset-filters-btn')?.addEventListener('click', resetAllFilters);
  document.getElementById('empty-reset-btn')?.addEventListener('click', resetAllFilters);

  // Community Templates (@community/*) quick toggle
  const communityBtn = document.getElementById('community-filter-btn');
  communityBtn?.addEventListener('click', () => {
    state.communityOnly = !state.communityOnly;
    communityBtn.setAttribute('aria-pressed', String(state.communityOnly));
    syncFiltersToUrl();
    renderCatalog();
  });

  // Has Native quick toggle (swift/kotlin targets, requiresNativeRebuild, or native-service)
  const nativeBtn = document.getElementById('native-filter-btn');
  nativeBtn?.addEventListener('click', () => {
    state.nativeOnly = !state.nativeOnly;
    nativeBtn.setAttribute('aria-pressed', String(state.nativeOnly));
    syncFiltersToUrl();
    renderCatalog();
  });

  // Request modal triggers
  const requestModal = document.getElementById('request-modal');
  document.getElementById('open-request-btn')?.addEventListener('click', () => openModalBackdrop(requestModal));
  document.getElementById('empty-request-btn')?.addEventListener('click', () => openModalBackdrop(requestModal));
  document.getElementById('request-close-btn')?.addEventListener('click', () => closeModalBackdrop(requestModal));

  // Keyboard shortcuts modal triggers
  const shortcutsModal = document.getElementById('shortcuts-modal');
  document.getElementById('open-shortcuts-btn')?.addEventListener('click', () => openModalBackdrop(shortcutsModal));
  document.getElementById('shortcuts-close-btn')?.addEventListener('click', () => closeModalBackdrop(shortcutsModal));

  // In-page detail view triggers
  const detailView = document.getElementById('detail-view');
  document.getElementById('detail-close-btn')?.addEventListener('click', () => closeDetailView());
  document.getElementById('detail-prev-btn')?.addEventListener('click', () => navigateDetailModal(-1));
  document.getElementById('detail-next-btn')?.addEventListener('click', () => navigateDetailModal(1));
  document.getElementById('copy-cli-btn')?.addEventListener('click', copyCliCommand);
  document.getElementById('copy-ai-context-btn')?.addEventListener('click', copyAiContext);

  // Sync browser Back/Forward with #item=<id>
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash || '';
    if (hash.startsWith('#item=')) {
      const id = decodeURIComponent(hash.slice('#item='.length));
      const matched = state.items.find((entry) => entry.id === id);
      if (matched) openDetailModal(matched, { updateHash: false });
    } else if (detailView && !detailView.hidden) {
      closeDetailView({ updateHash: false });
    }
  });

  // Backdrop click dismissal (utility dialogs only)
  for (const modal of [requestModal, shortcutsModal]) {
    modal?.addEventListener('click', (event) => {
      if (event.target === modal) closeModalBackdrop(modal);
    });
  }

  // Global keyboard shortcuts: '/' focuses search; '?' opens shortcuts modal; Escape closes dialog/detail view or clears/blurs search
  document.addEventListener('keydown', (event) => {
    if (event.isComposing) return;

    const modalOpen =
      Boolean(requestModal && !requestModal.hidden) ||
      Boolean(shortcutsModal && !shortcutsModal.hidden);

    const target = event.target;
    const isEditable =
      target instanceof HTMLElement &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable);

    if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      if (modalOpen || isEditable) return;
      event.preventDefault();
      openModalBackdrop(shortcutsModal);
      return;
    }

    if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      if (modalOpen || isEditable) return;
      if (detailView && !detailView.hidden) closeDetailView();
      if (searchInput instanceof HTMLInputElement) {
        event.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
      return;
    }

    const activeModal =
      requestModal && !requestModal.hidden
        ? requestModal
        : shortcutsModal && !shortcutsModal.hidden
          ? shortcutsModal
          : null;

    if (event.key === 'Tab' && activeModal) {
      trapFocusInModal(activeModal, event);
      return;
    }

    if (
      detailView &&
      !detailView.hidden &&
      !modalOpen &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
    ) {
      if (isEditable) return;
      event.preventDefault();
      const isRtl = document.documentElement.dir === 'rtl';
      const step = event.key === 'ArrowRight' ? (isRtl ? -1 : 1) : isRtl ? 1 : -1;
      navigateDetailModal(step);
      return;
    }

    if (event.key !== 'Escape') return;
    if (requestModal && !requestModal.hidden) {
      closeModalBackdrop(requestModal);
    } else if (shortcutsModal && !shortcutsModal.hidden) {
      closeModalBackdrop(shortcutsModal);
    } else if (detailView && !detailView.hidden) {
      closeDetailView();
    } else if (searchInput instanceof HTMLInputElement && document.activeElement === searchInput) {
      if (searchInput.value.length > 0 || state.query.length > 0) {
        searchInput.value = '';
        state.query = '';
        syncFiltersToUrl();
        renderCatalog();
      }
      searchInput.blur();
      syncSearchHint();
    }
  });
}

async function loadRegistry() {
  const noticeEl = document.getElementById('fallback-notice');
  try {
    const response = await fetch(REGISTRY_INDEX_URL, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    if (!data || !Array.isArray(data.items)) {
      throw new Error('Invalid registry index format');
    }
    state.items = data.items;
    if (noticeEl) noticeEl.hidden = true;
  } catch {
    state.items = FILE_FALLBACK_REGISTRY.items;
    if (noticeEl) {
      const isFile = window.location.protocol === 'file:';
      noticeEl.textContent = isFile
        ? 'Opened over file:// — browsers block local fetch(), so an embedded 3-item fallback snippet is shown. Run `npx serve .` from the repo root and open /website/ to load the full registry/index.json.'
        : 'Could not fetch ../registry/index.json — showing the embedded fallback snippet.';
      noticeEl.hidden = false;
    }
  }

  renderSummary();
  renderCatalog();
  const hash = window.location.hash || '';
  if (hash.startsWith('#item=')) {
    const id = decodeURIComponent(hash.slice('#item='.length));
    const matched = state.items.find((entry) => entry.id === id);
    if (matched) openDetailModal(matched, { updateHash: false, focusModal: false });
  }
}

function init() {
  const savedPreset = readStorage(STORAGE_PRESET_KEY);
  const savedMode = readStorage(STORAGE_MODE_KEY);
  const savedLocale = readStorage(STORAGE_LOCALE_KEY);
  const savedDir = readStorage(STORAGE_DIR_KEY);
  applyTheme(
    savedPreset === 'crisp' || savedPreset === 'matte' || savedPreset === 'warm'
      ? savedPreset
      : 'crisp',
    savedMode === 'light' || savedMode === 'dark' ? savedMode : 'light',
  );
  const initialLocale = savedLocale === 'zh' || savedLocale === 'ar' ? savedLocale : 'en';
  applyLocale(initialLocale, { syncDir: false });
  if (savedDir === 'rtl' || savedDir === 'ltr') {
    applyDirection(savedDir, false);
  } else {
    applyDirection(initialLocale === 'ar' ? 'rtl' : 'ltr', false);
  }
  hydrateFiltersFromUrl();
  bindEvents();
  loadRegistry();
}

init();
