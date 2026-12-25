# Wave 22 OSS Benchmark: Floating Collision Flipping & Deterministic Table Sorting

- **Date**: 2026-12-26
- **Issue**: `MUI-P-102`
- **Referenced Projects**: Floating UI, TanStack Table v8, Ant Design v5

## Key Findings

1. **Pure Zero-DOM Floating Positioner (`Floating UI`)**
   - Popovers, menus, hover cards, and tooltips across Web (`getBoundingClientRect`), React Native (`measureInWindow`), and Mini-Programs (`boundingClientRect`) share identical placement math:
     - Primary placement (`top` / `bottom` / `left` / `right`) + logical alignment (`start` / `center` / `end`)
     - RTL-aware horizontal mirroring for `start` / `end`
     - Collision **flip** along the main axis when overflowing viewport edges
     - Cross-axis **shift** clamping inside `[padding, viewport - size - padding]`

2. **Deterministic Stable Table Sorting (`TanStack Table v8`, `Ant Design v5`)**
   - Default JS `.sort()` lacks nulls-last semantics and mixed-type safety.
   - Pure `sortAndPaginateRows` handles numbers, strings (`localeCompare`), null/undefined always last regardless of direction, stable original-index tie-breaking, and safe pagination slicing.

## Wave 22 Deliverables (`MUI-P-102..105`)

- `@monok-ui/core/table-sort` + `@monok-ui/core/positioner` (**55** core subpaths!)
- `@monok-ui/react` `SortableDataTable` & `@monok-ui/vue` `MkSortableDataTable` (combining `table-sort` + `selection` Shift-range & indeterminate select-all)
- `packages/conformance/src/goal-w22-table-and-positioner.test.ts` + `@monok/table-and-positioner` manifest
