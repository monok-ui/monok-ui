import React from 'react';
import {
  ArrowUp,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsUpDown,
  Info,
  Menu,
  Minus,
  Plus,
  Search,
  TriangleAlert,
  Upload,
  X,
} from 'lucide-react-native';

interface IconProps {
  color: unknown;
  size?: number;
}

const col = (c: unknown): string | undefined => (typeof c === 'string' ? c : undefined);

export function CheckIcon({ color, size = 14 }: IconProps) {
  return <Check color={col(color)} size={size} strokeWidth={2} />;
}
export function MinusIcon({ color, size = 14 }: IconProps) {
  return <Minus color={col(color)} size={size} strokeWidth={2} />;
}
export function CrossIcon({ color, size = 14 }: IconProps) {
  return <X color={col(color)} size={size} strokeWidth={2} />;
}
export function PlusIcon({ color, size = 14 }: IconProps) {
  return <Plus color={col(color)} size={size} strokeWidth={2} />;
}
export function ChevronDownIcon({ color, size = 14 }: IconProps) {
  return <ChevronDown color={col(color)} size={size} strokeWidth={2} />;
}
export function ChevronUpIcon({ color, size = 14 }: IconProps) {
  return <ChevronUp color={col(color)} size={size} strokeWidth={2} />;
}
export function ChevronRightIcon({ color, size = 14 }: IconProps) {
  return <ChevronRight color={col(color)} size={size} strokeWidth={2} />;
}
export function ChevronLeftIcon({ color, size = 14 }: IconProps) {
  return <ChevronLeft color={col(color)} size={size} strokeWidth={2} />;
}
export function SearchIcon({ color, size = 15 }: IconProps) {
  return <Search color={col(color)} size={size} strokeWidth={1.8} />;
}
export function CalendarIcon({ color, size = 16 }: IconProps) {
  return <Calendar color={col(color)} size={size} strokeWidth={1.6} />;
}
export function UploadIcon({ color, size = 20 }: IconProps) {
  return <Upload color={col(color)} size={size} strokeWidth={1.8} />;
}
export function InfoIcon({ color, size = 16 }: IconProps) {
  return <Info color={col(color)} size={size} strokeWidth={1.8} />;
}
export function WarningIcon({ color, size = 16 }: IconProps) {
  return <TriangleAlert color={col(color)} size={size} strokeWidth={1.8} />;
}
export function SortIcon({ color, size = 12 }: IconProps & { direction?: 'asc' | 'desc' | null }) {
  return <ChevronsUpDown color={col(color)} size={size} strokeWidth={1.8} />;
}
export function SendArrowIcon({ color, size = 16 }: IconProps) {
  return <ArrowUp color={col(color)} size={size} strokeWidth={2} />;
}
export function GripIcon({ color, size = 20 }: IconProps) {
  return <Menu color={col(color)} size={size} strokeWidth={1.8} />;
}
