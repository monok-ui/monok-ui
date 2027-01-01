export interface Messages {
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

export const DEFAULT_MESSAGES: Readonly<Messages> = {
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
};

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

export interface Translator {
  locale: string;
  direction: 'ltr' | 'rtl';
  messages: Messages;
  t: (key: keyof Messages, params?: Readonly<Record<string, string | number>>) => string;
}

export function createStyleTranslator(overrides?: Partial<Messages>): Translator {
  const messages: Messages = overrides ? { ...DEFAULT_MESSAGES, ...overrides } : { ...DEFAULT_MESSAGES };
  return {
    locale: 'en-US',
    direction: 'ltr',
    messages,
    t(key, params) {
      return formatMessage(messages[key], params);
    },
  };
}
