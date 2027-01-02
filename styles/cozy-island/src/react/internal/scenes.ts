// Found with `new URL`, not imported, so that Node can load the package without a loader for SVG files.
export const sweetCorner = new URL('../../../assets/sweet-corner.svg', import.meta.url).href;
export const coffeeBreak = new URL('../../../assets/coffee-break.svg', import.meta.url).href;
export const forestGrove = new URL('../../../assets/forest-grove.svg', import.meta.url).href;
export const starryCamp = new URL('../../../assets/starry-camp.svg', import.meta.url).href;
