export type TextDirection = 'ltr' | 'rtl';
export type MonokLocale = 'en-US' | 'zh-CN' | 'ar';

export interface MonokMessages {
  close: string;
  cancel: string;
  confirm: string;
  next: string;
  previous: string;
  clear: string;
  copy: string;
  copied: string;
  loading: string;
  refresh: string;
  empty: string;
  search: string;
  resetFilters: string;
  selectAll: string;
  sortAscending: string;
  sortDescending: string;
  errorSummaryTitle: string;
  moveUp: string;
  moveDown: string;
  reorderInstructions: string;
  reorderPickedUp: string;
  reorderMoved: string;
  reorderDropped: string;
  reorderCancelled: string;
  meterLow: string;
  meterOptimum: string;
  meterHigh: string;
  toolbarLabel: string;
  pageIndicator: string;
  selectPlaceholder: string;
  comboboxPlaceholder: string;
  noResults: string;
  showOptions: string;
  dismiss: string;
  notifications: string;
  increase: string;
  decrease: string;
  chooseDate: string;
  previousMonth: string;
  nextMonth: string;
  chooseFiles: string;
  dropFiles: string;
  removeItem: string;
  fileWrongType: string;
  fileTooLarge: string;
  tooManyFiles: string;
  breadcrumbLabel: string;
  showMoreItems: string;
  paginationLabel: string;
  previousPage: string;
  nextPage: string;
  pageLabel: string;
  stepperLabel: string;
  stepComplete: string;
  stepCurrent: string;
  stepUpcoming: string;
  selectRow: string;
  tableScrollRegion: string;
  actions: string;
  commands: string;
  commandPlaceholder: string;
  back: string;
  sheetHeight: string;
  send: string;
  messagePlaceholder: string;
  messagesLabel: string;
  typingIndicator: string;
  year: string;
  month: string;
  day: string;
  hour: string;
  minute: string;
  dayPeriod: string;
  dateTimePicker: string;
  datePicker: string;
  timePicker: string;
  wheelPicker: string;
  chooseColor: string;
  customColor: string;
  reorderGrip: string;
  moreActions: string;
  editActions: string;
  indexLabel: string;
}

const RTL_LANG_PREFIXES = new Set(['ar', 'he', 'fa', 'ur', 'yi', 'dv', 'ps', 'ku']);

export const MONOK_MESSAGES: Readonly<Record<MonokLocale, Readonly<MonokMessages>>> = {
  'en-US': {
    close: 'Close',
    cancel: 'Cancel',
    confirm: 'Confirm',
    next: 'Next',
    previous: 'Previous',
    clear: 'Clear',
    copy: 'Copy',
    copied: 'Copied',
    loading: 'Loading...',
    refresh: 'Refresh',
    empty: 'No items found',
    search: 'Search',
    resetFilters: 'Reset filters',
    selectAll: 'Select all',
    sortAscending: 'Sorted ascending',
    sortDescending: 'Sorted descending',
    errorSummaryTitle: 'There is a problem',
    moveUp: 'Move up',
    moveDown: 'Move down',
    reorderInstructions:
      'Press Space or Enter to pick up, Arrow keys to move, Space or Enter to drop, or Escape to cancel.',
    reorderPickedUp: 'Picked up {label} at position {position} of {total}.',
    reorderMoved: 'Moved {label} to position {position} of {total}.',
    reorderDropped: 'Dropped {label} at position {position} of {total}.',
    reorderCancelled: 'Reordering cancelled. {label} returned to position {position}.',
    meterLow: 'Low',
    meterOptimum: 'Optimal',
    meterHigh: 'High',
    toolbarLabel: 'Toolbar',
    pageIndicator: 'Page {page} of {pageCount}',
    selectPlaceholder: 'Select an option',
    comboboxPlaceholder: 'Search',
    noResults: 'No results',
    showOptions: 'Show options',
    dismiss: 'Dismiss',
    notifications: 'Notifications',
    increase: 'Increase',
    decrease: 'Decrease',
    chooseDate: 'Choose a date',
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    chooseFiles: 'Choose files',
    dropFiles: 'or drop them here',
    removeItem: 'Remove {label}',
    fileWrongType: '{label} is not an accepted type',
    fileTooLarge: '{label} is too large',
    tooManyFiles: '{label} is one file too many',
    breadcrumbLabel: 'Breadcrumb',
    showMoreItems: 'Show {count} more items',
    paginationLabel: 'Pagination',
    previousPage: 'Previous page',
    nextPage: 'Next page',
    pageLabel: 'Page {page}',
    stepperLabel: 'Progress',
    stepComplete: 'Completed',
    stepCurrent: 'Current',
    stepUpcoming: 'Upcoming',
    selectRow: 'Select row {row}',
    tableScrollRegion: 'Scrollable table',
    actions: 'Actions',
    commands: 'Commands',
    commandPlaceholder: 'Type a command or search',
    back: 'Back',
    sheetHeight: 'Height of the panel',
    send: 'Send',
    messagePlaceholder: 'Message',
    messagesLabel: 'Messages',
    typingIndicator: 'Typing',
    year: 'Year',
    month: 'Month',
    day: 'Day',
    hour: 'Hour',
    minute: 'Minute',
    dayPeriod: 'AM/PM',
    dateTimePicker: 'Date and time picker',
    datePicker: 'Date picker',
    timePicker: 'Time picker',
    wheelPicker: 'Picker',
    chooseColor: 'Choose color',
    customColor: 'Custom color',
    reorderGrip: 'Drag to reorder {label}',
    moreActions: 'More actions',
    editActions: 'Edit actions',
    indexLabel: 'Index',
  },
  'zh-CN': {
    close: '关闭',
    cancel: '取消',
    confirm: '确认',
    next: '下一步',
    previous: '上一步',
    clear: '清除',
    copy: '复制',
    copied: '已复制',
    loading: '加载中...',
    refresh: '刷新',
    empty: '暂无内容',
    search: '搜索',
    resetFilters: '重置筛选',
    selectAll: '全选',
    sortAscending: '已升序排列',
    sortDescending: '已降序排列',
    errorSummaryTitle: '请检查以下问题',
    moveUp: '上移',
    moveDown: '下移',
    reorderInstructions: '按空格或回车拿起项目，使用方向键移动，再次按空格或回车放下，按 Esc 取消。',
    reorderPickedUp: '已拿起 {label}，当前位置第 {position} 项，共 {total} 项。',
    reorderMoved: '已将 {label} 移至第 {position} 项，共 {total} 项。',
    reorderDropped: '已将 {label} 放在第 {position} 项，共 {total} 项。',
    reorderCancelled: '已取消排序，{label} 已回到第 {position} 项。',
    meterLow: '偏低',
    meterOptimum: '良好',
    meterHigh: '偏高',
    toolbarLabel: '工具栏',
    pageIndicator: '第 {page} / {pageCount} 页',
    selectPlaceholder: '请选择',
    comboboxPlaceholder: '搜索',
    noResults: '无匹配项',
    showOptions: '显示选项',
    dismiss: '关闭',
    notifications: '通知',
    increase: '增加',
    decrease: '减少',
    chooseDate: '选择日期',
    previousMonth: '上个月',
    nextMonth: '下个月',
    chooseFiles: '选择文件',
    dropFiles: '或拖到这里',
    removeItem: '移除 {label}',
    fileWrongType: '不支持 {label} 的类型',
    fileTooLarge: '{label} 太大',
    tooManyFiles: '{label} 超出数量上限',
    breadcrumbLabel: '面包屑导航',
    showMoreItems: '展开其余 {count} 项',
    paginationLabel: '分页',
    previousPage: '上一页',
    nextPage: '下一页',
    pageLabel: '第 {page} 页',
    stepperLabel: '步骤',
    stepComplete: '已完成',
    stepCurrent: '当前',
    stepUpcoming: '待完成',
    selectRow: '选择第 {row} 行',
    tableScrollRegion: '可滚动表格',
    actions: '操作',
    commands: '命令',
    commandPlaceholder: '输入命令或搜索',
    back: '返回',
    sheetHeight: '面板高度',
    send: '发送',
    messagePlaceholder: '信息',
    messagesLabel: '消息',
    typingIndicator: '正在输入',
    year: '年',
    month: '月',
    day: '日',
    hour: '时',
    minute: '分',
    dayPeriod: '上午/下午',
    dateTimePicker: '日期和时间选择器',
    datePicker: '日期选择器',
    timePicker: '时间选择器',
    wheelPicker: '选择器',
    chooseColor: '选择颜色',
    customColor: '自定义颜色',
    reorderGrip: '拖动以重新排序 {label}',
    moreActions: '更多操作',
    editActions: '编辑操作',
    indexLabel: '索引',
  },
  ar: {
    close: 'إغلاق',
    cancel: 'إلغاء',
    confirm: 'تأكيد',
    next: 'التالي',
    previous: 'السابق',
    clear: 'مسح',
    copy: 'نسخ',
    copied: 'تم النسخ',
    loading: 'جارٍ التحميل...',
    refresh: 'تحديث',
    empty: 'لا توجد عناصر',
    search: 'بحث',
    resetFilters: 'إعادة ضبط المرشحات',
    selectAll: 'تحديد الكل',
    sortAscending: 'مرتب تصاعديًا',
    sortDescending: 'مرتب تنازليًا',
    errorSummaryTitle: 'توجد مشكلة',
    moveUp: 'تحريك لأعلى',
    moveDown: 'تحريك لأسفل',
    reorderInstructions:
      'اضغط على مسافة أو إدخال لالتقاط العنصر، ومفاتيح الأسهم للتحريك، ومسافة أو إدخال للإفلات، أو Esc للإلغاء.',
    reorderPickedUp: 'تم التقاط {label} في الموضع {position} من {total}.',
    reorderMoved: 'تم نقل {label} إلى الموضع {position} من {total}.',
    reorderDropped: 'تم وضع {label} في الموضع {position} من {total}.',
    reorderCancelled: 'تم إلغاء إعادة الترتيب وعاد {label} إلى الموضع {position}.',
    meterLow: 'منخفض',
    meterOptimum: 'مثالي',
    meterHigh: 'مرتفع',
    toolbarLabel: 'شريط الأدوات',
    pageIndicator: 'صفحة {page} من {pageCount}',
    selectPlaceholder: 'اختر خيارًا',
    comboboxPlaceholder: 'بحث',
    noResults: 'لا توجد نتائج',
    showOptions: 'عرض الخيارات',
    dismiss: 'إغلاق',
    notifications: 'الإشعارات',
    increase: 'زيادة',
    decrease: 'إنقاص',
    chooseDate: 'اختر تاريخًا',
    previousMonth: 'الشهر السابق',
    nextMonth: 'الشهر التالي',
    chooseFiles: 'اختر ملفات',
    dropFiles: 'أو أفلتها هنا',
    removeItem: 'إزالة {label}',
    fileWrongType: 'نوع {label} غير مقبول',
    fileTooLarge: '{label} كبير جدًا',
    tooManyFiles: '{label} يتجاوز العدد المسموح',
    breadcrumbLabel: 'مسار التنقل',
    showMoreItems: 'عرض {count} عناصر أخرى',
    paginationLabel: 'ترقيم الصفحات',
    previousPage: 'الصفحة السابقة',
    nextPage: 'الصفحة التالية',
    pageLabel: 'صفحة {page}',
    stepperLabel: 'التقدم',
    stepComplete: 'مكتمل',
    stepCurrent: 'حالي',
    stepUpcoming: 'قادم',
    selectRow: 'تحديد الصف {row}',
    tableScrollRegion: 'جدول قابل للتمرير',
    actions: 'الإجراءات',
    commands: 'الأوامر',
    commandPlaceholder: 'اكتب أمرًا أو ابحث',
    back: 'رجوع',
    sheetHeight: 'ارتفاع اللوحة',
    send: 'إرسال',
    messagePlaceholder: 'رسالة',
    messagesLabel: 'الرسائل',
    typingIndicator: 'يكتب الآن',
    year: 'السنة',
    month: 'الشهر',
    day: 'اليوم',
    hour: 'الساعة',
    minute: 'الدقيقة',
    dayPeriod: 'ص/م',
    dateTimePicker: 'منتقي التاريخ والوقت',
    datePicker: 'منتقي التاريخ',
    timePicker: 'منتقي الوقت',
    wheelPicker: 'منتقي',
    chooseColor: 'اختر لونًا',
    customColor: 'لون مخصص',
    reorderGrip: 'اسحب لإعادة ترتيب {label}',
    moreActions: 'المزيد من الإجراءات',
    editActions: 'إجراءات التحرير',
    indexLabel: 'فهرس',
  },
};

/**
 * Resolves writing direction (`ltr` / `rtl`) from any BCP-47 locale tag.
 */
export function resolveDirection(locale?: string): TextDirection {
  if (!locale) return 'ltr';
  const lang = locale.trim().toLowerCase().split(/[-_]/)[0] ?? '';
  return RTL_LANG_PREFIXES.has(lang) ? 'rtl' : 'ltr';
}

/**
 * Normalizes a BCP-47 locale tag to the closest built-in Monok UI message bundle.
 */
export function normalizeLocale(locale?: string): MonokLocale {
  if (!locale) return 'en-US';
  const cleaned = locale.trim().replace(/_/g, '-');
  const lower = cleaned.toLowerCase();
  if (lower === 'zh-cn' || lower.startsWith('zh')) return 'zh-CN';
  if (lower === 'ar' || lower.startsWith('ar-')) return 'ar';
  return 'en-US';
}

/**
 * Replaces `{token}` placeholders in a message template without mutating unmatched tokens.
 */
export function formatMessage(
  template: string,
  params?: Readonly<Record<string, string | number>>
): string {
  if (!params) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key: string) => {
    const value = params[key];
    return value === undefined ? match : String(value);
  });
}

export interface MonokTranslator {
  locale: string;
  bundleLocale: MonokLocale;
  direction: TextDirection;
  messages: MonokMessages;
  t: (key: keyof MonokMessages, params?: Readonly<Record<string, string | number>>) => string;
}

/**
 * Creates a lightweight zero-DOM translator compatible with Web, RN, and Mini-Programs.
 * Supports partial dictionary overrides for integrating `i18next`, `react-intl`, or `vue-i18n`.
 */
export function createTranslator(
  locale = 'en-US',
  overrides?: Partial<MonokMessages>
): MonokTranslator {
  const bundleLocale = normalizeLocale(locale);
  const direction = resolveDirection(locale);
  const base = MONOK_MESSAGES[bundleLocale];
  const messages: MonokMessages = overrides ? { ...base, ...overrides } : { ...base };
  return {
    locale,
    bundleLocale,
    direction,
    messages,
    t(key, params) {
      return formatMessage(messages[key], params);
    },
  };
}

const numberFormatters = new Map<string, Intl.NumberFormat>();

/** Formats a number according to the active BCP-47 locale. */
export function formatNumber(value: number, locale: string): string {
  if (typeof Intl === 'undefined') return String(value);
  let formatter = numberFormatters.get(locale);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale);
    numberFormatters.set(locale, formatter);
  }
  return formatter.format(value);
}
