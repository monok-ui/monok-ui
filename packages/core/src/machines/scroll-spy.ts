import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 ScrollSpy solver for docs tables of contents & sticky section navs.
 * Picks the last section whose `top <= scrollTop + offsetPx`, and snaps to the final
 * section once the viewport reaches the scrollable bottom so short trailing sections activate.
 */

export interface ScrollSpySection {
  readonly id: string;
  readonly top: number;
}

export interface ComputeScrollSpyInput {
  readonly sections: readonly ScrollSpySection[];
  readonly scrollTop: number;
  readonly offsetPx?: number;
  readonly viewportHeight?: number;
  readonly scrollHeight?: number;
}

export function computeScrollSpyActive(input: ComputeScrollSpyInput): string | null {
  const { sections, scrollTop } = input;
  if (sections.length === 0) return null;

  const sorted = sections
    .filter((s) => Number.isFinite(s.top) && s.id.trim().length > 0)
    .slice()
    .sort((a, b) => a.top - b.top);
  if (sorted.length === 0) return null;

  const safeScrollTop = Number.isFinite(scrollTop) ? Math.max(0, scrollTop) : 0;
  const offset =
    input.offsetPx !== undefined && Number.isFinite(input.offsetPx) ? Math.max(0, input.offsetPx) : 0;

  // Snap to the last section when scrolled to the bottom of the document/container.
  if (
    input.viewportHeight !== undefined &&
    input.scrollHeight !== undefined &&
    Number.isFinite(input.viewportHeight) &&
    Number.isFinite(input.scrollHeight) &&
    input.scrollHeight > 0 &&
    safeScrollTop + input.viewportHeight >= input.scrollHeight - 1
  ) {
    return sorted[sorted.length - 1]!.id;
  }

  const threshold = safeScrollTop + offset;
  let active = sorted[0]!.id;
  for (const section of sorted) {
    if (section.top <= threshold) {
      active = section.id;
    } else {
      break;
    }
  }
  return active;
}

export interface ScrollSpyProps {
  sections: readonly ScrollSpySection[];
  offsetPx?: number;
  onActiveChange?: (activeId: string | null) => void;
}

export interface ScrollSpySnapshot {
  activeId: string | null;
  scrollTop: number;
  sectionCount: number;
}

export type ScrollSpyEvent =
  | { type: 'SCROLL'; scrollTop: number; viewportHeight?: number; scrollHeight?: number }
  | { type: 'SET_SECTIONS'; sections: readonly ScrollSpySection[] }
  | { type: 'JUMP'; id: string };

export type ScrollSpyMachine = Machine<ScrollSpySnapshot, ScrollSpyEvent, ScrollSpyProps>;

interface ScrollSpyInternalState {
  sections: readonly ScrollSpySection[];
  scrollTop: number;
  activeId: string | null;
}

export function createScrollSpyMachine(initialProps: ScrollSpyProps): ScrollSpyMachine {
  const initialActive = computeScrollSpyActive({
    sections: initialProps.sections,
    scrollTop: 0,
    offsetPx: initialProps.offsetPx,
  });

  return createStoreMachine<
    ScrollSpyInternalState,
    ScrollSpyEvent,
    ScrollSpyProps,
    ScrollSpySnapshot
  >({
    initialProps,
    initialState: {
      sections: initialProps.sections,
      scrollTop: 0,
      activeId: initialActive,
    },
    projectSnapshot(state) {
      return {
        activeId: state.activeId,
        scrollTop: state.scrollTop,
        sectionCount: state.sections.length,
      };
    },
    reduce(state, event, props, effects) {
      switch (event.type) {
        case 'SCROLL': {
          const safeTop = Number.isFinite(event.scrollTop) ? Math.max(0, event.scrollTop) : 0;
          const nextActive = computeScrollSpyActive({
            sections: state.sections,
            scrollTop: safeTop,
            offsetPx: props.offsetPx,
            viewportHeight: event.viewportHeight,
            scrollHeight: event.scrollHeight,
          });
          if (nextActive === state.activeId && safeTop === state.scrollTop) return state;
          if (nextActive !== state.activeId) {
            effects.defer(() => props.onActiveChange?.(nextActive));
          }
          return { ...state, scrollTop: safeTop, activeId: nextActive };
        }
        case 'SET_SECTIONS': {
          const nextActive = computeScrollSpyActive({
            sections: event.sections,
            scrollTop: state.scrollTop,
            offsetPx: props.offsetPx,
          });
          if (nextActive !== state.activeId) {
            effects.defer(() => props.onActiveChange?.(nextActive));
          }
          return { ...state, sections: event.sections, activeId: nextActive };
        }
        case 'JUMP': {
          const target = state.sections.find((s) => s.id === event.id);
          if (!target) return state;
          const changed = state.activeId !== target.id;
          if (changed) {
            effects.defer(() => props.onActiveChange?.(target.id));
          }
          return { ...state, scrollTop: Math.max(0, target.top), activeId: target.id };
        }
      }
    },
  });
}
