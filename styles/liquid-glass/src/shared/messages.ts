/** The built-in text. Each can be replaced through the prop named next to it. */
export const MESSAGES = {
  /** Input, SearchField: `clearLabel` */
  clear: "Clear",
  /** SearchField: `placeholder` */
  search: "Search",
  /** Combobox: `toggleLabel` */
  showOptions: "Show options",
  /** Combobox: `empty` */
  noResults: "No results",
  /** Modal, Sheet: `closeLabel`. ModalClose: `aria-label` */
  close: "Close",
  /** Sheet: `resizeLabel` */
  resize: "Resize",
  /** SidebarTrigger: `aria-label` */
  toggleSidebar: "Toggle Sidebar",
  /** Spinner: `aria-label` */
  loading: "Loading",
  /** Stepper: `decreaseLabel` */
  decrease: "Decrease",
  /** Stepper: `increaseLabel` */
  increase: "Increase",
  /** CodeBlock: `labels` */
  code: "Code",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Could not copy",
  /** Markdown: `labels` */
  table: "Table",
  taskDone: "Done",
  taskOpen: "Not done",
  source: (id: string, title?: string) => (title ? `Source ${id}: ${title}` : `Source ${id}`),
  /** Conversation: `labels` */
  conversation: "Conversation",
  toEnd: "Go to the latest message",
  /** Message: `labels` */
  you: "You",
  assistant: "Assistant",
  writing: "Writing an answer",
  failed: "The answer could not be finished.",
  retry: "Try again",
  edit: "Edit",
  editMessage: "Edit message",
  cancel: "Cancel",
  send: "Send",
  /** Composer: `labels` */
  message: "Message",
  stop: "Stop",
  attach: "Attach files",
  dropFiles: "Drop files here",
  attachments: "Attached files",
  removeFile: (name: string) => `Remove ${name}`,
  rejectedType: (name: string) => `${name} is a kind of file that can't be attached.`,
  rejectedSize: (name: string) => `${name} is too large.`,
  rejectedCount: (name: string) => `${name} is one file too many.`,
  /** MessageActions: `labels` */
  regenerate: "Write it again",
  goodAnswer: "Good answer",
  badAnswer: "Bad answer",
  previousAnswer: "Previous answer",
  nextAnswer: "Next answer",
  answerOf: (index: number, count: number) => `Answer ${index} of ${count}`,
  /** Reasoning: `labels` */
  thinking: "Thinking",
  thought: "Thought about it",
  thoughtFor: (seconds: number) => `Thought for ${seconds} ${seconds === 1 ? "second" : "seconds"}`,
  /** ToolCall: `labels` */
  toolPreparing: "Preparing",
  toolApproval: "Needs your approval",
  toolRunning: "Running",
  toolDone: "Done",
  toolError: "Failed",
  toolDenied: "Not allowed",
  toolInput: "Input",
  toolOutput: "Result",
  allow: "Allow",
  deny: "Don't allow",
  /** Sources: `labels` */
  sources: (count: number) => `${count} ${count === 1 ? "source" : "sources"}`,
  /** Suggestions: `labels` */
  suggestions: "Suggestions",
} as const;
