# Agent Note: Liquid Glass Is a Port of Glisse

Status: implemented

It applies the [model of independent works](./2027-01-02-independent-styles-and-feature-components.md) to a style that comes from another project.

## Problem

The first Liquid Glass had 62 components on four platforms, built on shared parts and CSS skins. Its glass was mostly CSS. [Glisse](https://github.com/0kzh/glisse) (MIT, React) draws the material much closer to the original: the rim bends what is behind it in every browser, thumbs and selections lift into lenses, and menus grow out of their button.

## Decision

1. **Glisse replaces the old style completely**, under the same name, package and prefix. The source was copied and adapted, not rewritten, so that later fixes of Glisse can be compared and taken over. `SPEC.md` names the commit and every difference.
2. **No compatibility.** The 44 components that Glisse does not have, and the Vue, Angular and React Native versions, are gone. Other platforms follow after the project owner has approved the look on React.
3. **The colors stay as they are in Glisse**, text included. The owner decided this, first for this style and then for every port. There is no minimum contrast for works, and no gate for it.
4. **Dialogs do not use `showModal()`.** A browser makes everything outside a native modal dialog inert and draws the dialog above all. A popup of another work, which is rendered at the end of `<body>`, could then be neither seen nor pressed. The shared `OverlayManager` holds the page instead.
5. **The order of stylesheets is part of the source.** Rules of Glisse rely on coming after each other, so `src/shared/styles.css` lists the parts and `monok-build` follows that list.

## Alternatives considered

- **A separate style next to the old one.** Rejected by the owner: there should be one Liquid Glass.
- **Replacing only the React components with the same name.** Rejected: two looks and two APIs in one package.
- **Darker blue and red for more contrast.** Rejected by the owner in favor of the original colors.
- **Depending on the `glisse` package.** Rejected: it inserts its own stylesheet, styles `:root`, and does not know the shared `OverlayManager`.

## Consequences

- Only Liquid Glass and Cozy Island remain as style works, both React only. Feature components cover Vue, Angular and React Native in the browser tests and install trial.
- The tests of Glisse came along and run in `packages/conformance/src/liquid-glass`.
