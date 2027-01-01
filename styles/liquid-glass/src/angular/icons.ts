import { Component, Input } from '@angular/core';
import {
  LucideArrowUp,
  LucideCalendar,
  LucideCheck,
  LucideChevronDown,
  LucideChevronLeft,
  LucideChevronRight,
  LucideChevronUp,
  LucideChevronsUpDown,
  LucideCircleCheck,
  LucideCircleExclamationPoint,
  LucideDynamicIcon,
  LucideInfo,
  LucideMenu,
  LucideMinus,
  LucidePlus,
  LucideSearch,
  LucideStar,
  LucideTriangleExclamationPoint,
  LucideUpload,
  LucideX,
  type LucideIconData,
} from '@lucide/angular';

const ICONS = {
  chevron: LucideChevronDown.icon,
  check: LucideCheck.icon,
  minus: LucideMinus.icon,
  plus: LucidePlus.icon,
  close: LucideX.icon,
  info: LucideInfo.icon,
  success: LucideCircleCheck.icon,
  warning: LucideTriangleExclamationPoint.icon,
  danger: LucideCircleExclamationPoint.icon,
  left: LucideChevronLeft.icon,
  right: LucideChevronRight.icon,
  calendar: LucideCalendar.icon,
  search: LucideSearch.icon,
  upload: LucideUpload.icon,
  sort: LucideChevronsUpDown.icon,
  sortAsc: LucideChevronUp.icon,
  sortDesc: LucideChevronDown.icon,
  send: LucideArrowUp.icon,
  grip: LucideMenu.icon,
  star: LucideStar.icon,
} as const satisfies Record<string, LucideIconData>;

export type IconName = keyof typeof ICONS;

@Component({
  selector: 'mk-glass-icon',
  standalone: true,
  imports: [LucideDynamicIcon],
  host: { style: 'display: contents' },
  // monok-graphic: @lucide/angular renders icons on an <svg [lucideIcon]> host element
  template: '<svg [lucideIcon]="iconData" [size]="size" [strokeWidth]="strokeWidth" aria-hidden="true" focusable="false"></svg>',
})
export class Icon {
  protected iconData: LucideIconData = ICONS.check;
  @Input() size = 16;
  @Input() strokeWidth = 1.75;
  @Input({ required: true }) set name(value: IconName) {
    this.iconData = ICONS[value];
  }
}
