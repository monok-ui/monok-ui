import { h, type VNode } from 'vue';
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
} from '@lucide/vue';

const ICON_PROPS = {
  size: 16,
  strokeWidth: 1.75,
  'aria-hidden': 'true',
  focusable: 'false',
};

const icon = (comp: unknown, extra?: Record<string, unknown>): VNode =>
  h(comp as Parameters<typeof h>[0], extra ? { ...ICON_PROPS, ...extra } : ICON_PROPS);

export const chevronIcon = () => icon(ChevronDown);
export const checkIcon = () => icon(Check);
export const minusIcon = () => icon(Minus);
export const plusIcon = () => icon(Plus);
export const closeIcon = () => icon(X);
export const infoIcon = () => icon(Info);
export const successIcon = () => icon(CircleCheck);
export const warningIcon = () => icon(TriangleAlert);
export const dangerIcon = () => icon(CircleAlert);
export const chevronLeftIcon = () => icon(ChevronLeft);
export const chevronRightIcon = () => icon(ChevronRight);
export const calendarIcon = () => icon(Calendar);
export const searchIcon = () => icon(Search);
export const uploadIcon = () => icon(Upload);
export const sortIcon = () => icon(ChevronsUpDown);
export const sortAscIcon = () => icon(ChevronUp);
export const sortDescIcon = () => icon(ChevronDown);
export const sendArrowIcon = () => icon(ArrowUp, { strokeWidth: 2.1 });
export const gripIcon = () => icon(Menu, { size: 18 });
export const moveUpIcon = () => icon(ChevronUp, { size: 14 });
export const moveDownIcon = () => icon(ChevronDown, { size: 14 });
export const starIcon = () => icon(Star, { size: 14 });
