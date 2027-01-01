'use client';

import * as React from 'react';
import {
  ArrowUp,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsUpDown,
  CircleAlert,
  CircleCheck,
  Info,
  Menu,
  Minus,
  Plus,
  Search,
  Star,
  TriangleAlert,
  Upload,
  X,
} from 'lucide-react';

const ICON_PROPS = {
  size: 16,
  strokeWidth: 1.75,
  'aria-hidden': true as const,
  focusable: false as const,
};

export const ChevronIcon = () => <ChevronDown {...ICON_PROPS} />;
export const CheckIcon = () => <Check {...ICON_PROPS} />;
export const MinusIcon = () => <Minus {...ICON_PROPS} />;
export const PlusIcon = () => <Plus {...ICON_PROPS} />;
export const ChevronLeftIcon = () => <ChevronLeft {...ICON_PROPS} />;
export const ChevronRightIcon = () => <ChevronRight {...ICON_PROPS} />;
export const CalendarIcon = () => <Calendar {...ICON_PROPS} />;
export const UploadIcon = () => <Upload {...ICON_PROPS} />;
export const CloseIcon = () => <X {...ICON_PROPS} />;
export const InfoIcon = () => <Info {...ICON_PROPS} />;
export const SuccessIcon = () => <CircleCheck {...ICON_PROPS} />;
export const WarningIcon = () => <TriangleAlert {...ICON_PROPS} />;
export const DangerIcon = () => <CircleAlert {...ICON_PROPS} />;
export const SortIcon = () => <ChevronsUpDown {...ICON_PROPS} />;
export const SortAscIcon = () => <ChevronUp {...ICON_PROPS} />;
export const SortDescIcon = () => <ChevronDown {...ICON_PROPS} />;
export const SearchIcon = () => <Search {...ICON_PROPS} />;
export const SendArrowIcon = () => <ArrowUp size={16} strokeWidth={2.1} aria-hidden={true} focusable={false} />;
export const GripIcon = () => <Menu size={18} strokeWidth={1.75} aria-hidden={true} focusable={false} />;
export const MoveUpIcon = () => <ChevronUp size={14} strokeWidth={1.75} aria-hidden={true} focusable={false} />;
export const MoveDownIcon = () => <ChevronDown size={14} strokeWidth={1.75} aria-hidden={true} focusable={false} />;
export const StarIcon = () => <Star size={14} strokeWidth={1.75} aria-hidden={true} focusable={false} />;
