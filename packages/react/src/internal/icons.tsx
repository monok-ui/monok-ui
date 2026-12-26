'use client';

import * as React from 'react';

function Icon({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export const ChevronIcon = () => (
  <Icon>
    <path d="m4.5 6.5 3.5 3.5 3.5-3.5" />
  </Icon>
);

export const CheckIcon = () => (
  <Icon>
    <path d="m3.5 8.5 3 3 6-7" />
  </Icon>
);

export const MinusIcon = () => (
  <Icon>
    <path d="M4 8h8" />
  </Icon>
);

export const PlusIcon = () => (
  <Icon>
    <path d="M4 8h8M8 4v8" />
  </Icon>
);

export const ChevronLeftIcon = () => (
  <Icon>
    <path d="m9.5 4.5-3.5 3.5 3.5 3.5" />
  </Icon>
);

export const ChevronRightIcon = () => (
  <Icon>
    <path d="m6.5 4.5 3.5 3.5-3.5 3.5" />
  </Icon>
);

export const CalendarIcon = () => (
  <Icon>
    <path d="M2.75 4.25h10.5v9H2.75zM2.75 7h10.5M5.5 2.5v3M10.5 2.5v3" />
  </Icon>
);

export const UploadIcon = () => (
  <Icon>
    <path d="M8 10.5v-7m-3 3 3-3 3 3M2.75 10.5v2.75h10.5V10.5" />
  </Icon>
);

export const CloseIcon = () => (
  <Icon>
    <path d="m4.5 4.5 7 7m0-7-7 7" />
  </Icon>
);

export const InfoIcon = () => (
  <Icon>
    <circle cx="8" cy="8" r="6" />
    <path d="M8 7.5v3.5M8 5.25h.01" />
  </Icon>
);

export const SuccessIcon = () => (
  <Icon>
    <circle cx="8" cy="8" r="6" />
    <path d="m5.5 8.2 1.8 1.8 3.2-3.6" />
  </Icon>
);

export const WarningIcon = () => (
  <Icon>
    <path d="M7.15 2.75a1 1 0 0 1 1.7 0l5.1 8.85a1 1 0 0 1-.86 1.5H2.91a1 1 0 0 1-.86-1.5l5.1-8.85Z" />
    <path d="M8 6.2v3M8 11.1h.01" />
  </Icon>
);

export const DangerIcon = () => (
  <Icon>
    <circle cx="8" cy="8" r="6" />
    <path d="M8 5v3.5M8 10.9h.01" />
  </Icon>
);

export const SortIcon = () => (
  <Icon>
    <path d="m5.5 6.5 2.5-2.5 2.5 2.5M5.5 9.5 8 12l2.5-2.5" />
  </Icon>
);

export const SortAscIcon = () => (
  <Icon>
    <path d="m5 9.5 3-3 3 3" />
  </Icon>
);

export const SortDescIcon = () => (
  <Icon>
    <path d="m5 6.5 3 3 3-3" />
  </Icon>
);

export const SearchIcon = () => (
  <Icon>
    <path d="M7 11.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm3.25-1.25L13.5 13.5" />
  </Icon>
);
