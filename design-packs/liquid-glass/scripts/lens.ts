/**
 * Refraction as a CSS filter: bends what is behind a rounded rectangle at its edge, as SPEC.md
 * describes. One filter fits every size, because its map is an SVG laid out from the four edges.
 *
 * In the map, red moves the picture sideways and green up or down. 128 leaves it where it is.
 */
export interface Lens {
  radius: number;
  /** Width of the bent edge. */
  band: number;
  /** How far the picture moves at the very edge. */
  bend: number;
}

const round = (value: number) => Number(value.toFixed(3));
const channel = (strength: number) => Math.round(127.5 + 127.5 * strength);
const red = (strength: number) => `rgb(${channel(strength)},0,0)`;
const green = (strength: number) => `rgb(0,${channel(strength)},0)`;
const stop = (at: number, color: string, opacity = 1) =>
  `<stop offset='${round(at)}' stop-color='${color}'${opacity === 1 ? '' : ` stop-opacity='${round(opacity)}'`}/>`;

/** 1 at the edge, 0 at the end of the band, along a quarter circle. */
const bendAt = (t: number) => (t >= 1 ? 0 : 1 - Math.sqrt((2 - t) * t));
/** Closer together at the edge, where the curve is steep. */
const steps = Array.from({ length: 8 }, (_, i) => (i / 7) ** 2);

const escapeUrl = (svg: string) =>
  svg.replace(/[%#<>"&]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);

function lensMap({ radius: r, band }: Lens): string {
  const sides = [
    { id: 'l', color: red, sign: 1, from: "x2='1'" },
    { id: 'r', color: red, sign: -1, from: "x1='1' x2='0'" },
    { id: 't', color: green, sign: 1, from: "x2='0' y2='1'" },
    { id: 'b', color: green, sign: -1, from: "x2='0' y1='1' y2='0'" },
  ];
  // Lower case: the bent band of a side. Upper case: the direction across a corner.
  const gradients = sides
    .map(({ id, color, sign, from }) => {
      const band = steps.map((t) => stop(t, color(sign * bendAt(t)))).join('');
      const direction = stop(0, color(sign)) + stop(1, color(0));
      return (
        `<linearGradient id='${id}' ${from}>${band}</linearGradient>` +
        `<linearGradient id='${id.toUpperCase()}' ${from}>${direction}</linearGradient>`
      );
    })
    .join('');
  const ring = [...steps]
    .reverse()
    .map((t) => {
      const distance = 1 - (t * band) / r;
      return stop(distance, '#fff', distance > 0.01 ? Math.min(1, bendAt(t) / distance) : 0);
    })
    .join('');
  const screen = "style='mix-blend-mode:screen'";
  const at = (x: string, y: string, content: string) =>
    `<svg x='${x}' y='${y}' overflow='visible'>${content}</svg>`;
  const side = (box: string, still: string, fill: string) =>
    `<rect ${box} fill='${still}'/><rect ${box} fill='url(#${fill})' ${screen}/>`;
  const corner = (h: 'L' | 'R', v: 'T' | 'B') => {
    const x = h === 'L' ? 0 : -r;
    const y = v === 'T' ? 0 : -r;
    const box = `x='${x}' y='${y}' width='${r}' height='${r}'`;
    const center = `translate(${h === 'L' ? r : -r} ${v === 'T' ? r : -r})`;
    const id = `${h}${v}`;
    return at(
      h === 'L' ? '0' : '100%',
      v === 'T' ? '0' : '100%',
      `<mask id='${id}' maskUnits='userSpaceOnUse' ${box}><circle r='${2 * r}' transform='${center}' fill='url(#g)'/></mask>` +
        `<rect ${box} fill='#808000'/>` +
        `<g mask='url(#${id})'><rect ${box} fill='url(#${h})'/><rect ${box} fill='url(#${v})' ${screen}/></g>`
    );
  };
  return (
    `<svg xmlns='http://www.w3.org/2000/svg' width='100%' height='100%'><defs>${gradients}` +
    `<radialGradient id='g' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='${r}'>${ring}</radialGradient></defs>` +
    `<rect width='100%' height='100%' fill='#808000'/>` +
    side(`width='100%' height='${band}'`, red(0), 't') +
    at('0', '100%', side(`y='${-band}' width='100%' height='${band}'`, red(0), 'b')) +
    side(`width='${band}' height='100%'`, green(0), 'l') +
    at('100%', '0', side(`x='${-band}' width='${band}' height='100%'`, green(0), 'r')) +
    corner('L', 'T') +
    corner('R', 'T') +
    corner('L', 'B') +
    corner('R', 'B') +
    `</svg>`
  );
}

export function lensFilter(lens: Lens): string {
  const filter =
    `<svg xmlns='http://www.w3.org/2000/svg'>` +
    `<filter id='f' x='0' y='0' width='1' height='1' color-interpolation-filters='sRGB'>` +
    `<feImage href="data:image/svg+xml,${escapeUrl(lensMap(lens))}" preserveAspectRatio='none' result='m'/>` +
    `<feDisplacementMap in='SourceGraphic' in2='m' scale='${lens.bend * 2}' xChannelSelector='R' yChannelSelector='G'/>` +
    `</filter></svg>`;
  return `url("data:image/svg+xml,${escapeUrl(filter)}#f")`;
}
