import { Skia, type SkPath } from 'react-native-skia';

/** All coloring pages are authored in this square coordinate space. */
export const PAGE_SIZE = 1000;

export function circle(cx: number, cy: number, r: number): SkPath {
  return Skia.Path.Circle(cx, cy, r);
}

export function ellipse(cx: number, cy: number, rx: number, ry: number): SkPath {
  return Skia.Path.Oval(Skia.XYWHRect(cx - rx, cy - ry, rx * 2, ry * 2));
}

export function roundRect(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): SkPath {
  return Skia.Path.RRect(Skia.RRectXY(Skia.XYWHRect(x, y, w, h), r, r));
}

export function polygon(pts: [number, number][]): SkPath {
  const b = Skia.PathBuilder.Make();
  pts.forEach(([x, y], i) => {
    if (i === 0) b.moveTo(x, y);
    else b.lineTo(x, y);
  });
  return b.close().build();
}

export function fromSvg(d: string): SkPath {
  return Skia.Path.MakeFromSVGString(d) ?? Skia.PathBuilder.Make().build();
}

/** Alias – reads nicer for free-form outlines. */
export const path = fromSvg;

export function line(x1: number, y1: number, x2: number, y2: number): SkPath {
  return Skia.PathBuilder.Make().moveTo(x1, y1).lineTo(x2, y2).build();
}

export function star(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points = 5,
  rot = -Math.PI / 2,
): SkPath {
  const b = Skia.PathBuilder.Make();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = rot + (i * Math.PI) / points;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) b.moveTo(x, y);
    else b.lineTo(x, y);
  }
  return b.close().build();
}

export function heart(cx: number, cy: number, s: number): SkPath {
  const d =
    `M ${cx} ${cy + s * 0.95} ` +
    `C ${cx - s * 1.5} ${cy - s * 0.15}, ${cx - s * 0.75} ${cy - s * 1.05}, ${cx} ${cy - s * 0.35} ` +
    `C ${cx + s * 0.75} ${cy - s * 1.05}, ${cx + s * 1.5} ${cy - s * 0.15}, ${cx} ${cy + s * 0.95} Z`;
  return fromSvg(d);
}

/** Teardrop – rounded bottom, point at top. Good for petals, leaves, flames. */
export function drop(cx: number, cy: number, w: number, h: number): SkPath {
  return fromSvg(
    `M ${cx} ${cy - h} ` +
      `Q ${cx + w} ${cy - h * 0.15} ${cx + w} ${cy + h * 0.35} ` +
      `Q ${cx + w} ${cy + h} ${cx} ${cy + h} ` +
      `Q ${cx - w} ${cy + h} ${cx - w} ${cy + h * 0.35} ` +
      `Q ${cx - w} ${cy - h * 0.15} ${cx} ${cy - h} Z`,
  );
}

/** Half-disc sitting on a flat base at y = baseY, bulging upward. */
export function dome(cx: number, baseY: number, r: number): SkPath {
  return fromSvg(`M ${cx - r} ${baseY} A ${r} ${r} 0 0 1 ${cx + r} ${baseY} Z`);
}

/** A filled ring (annulus) – outer and inner circles wound opposite ways. */
export function ring(cx: number, cy: number, ro: number, ri: number): SkPath {
  return fromSvg(
    `M ${cx - ro} ${cy} a ${ro} ${ro} 0 1 0 ${ro * 2} 0 a ${ro} ${ro} 0 1 0 ${-ro * 2} 0 ` +
      `M ${cx - ri} ${cy} a ${ri} ${ri} 0 1 1 ${ri * 2} 0 a ${ri} ${ri} 0 1 1 ${-ri * 2} 0 Z`,
  );
}

/** Rounded triangle-ish ear / petal pointing along `angle` from (cx,cy). */
export function petalAt(
  cx: number,
  cy: number,
  angle: number,
  len: number,
  wide: number,
): SkPath {
  const tx = cx + Math.cos(angle) * len;
  const ty = cy + Math.sin(angle) * len;
  const px = Math.cos(angle + Math.PI / 2) * wide;
  const py = Math.sin(angle + Math.PI / 2) * wide;
  return fromSvg(
    `M ${cx} ${cy} Q ${cx + px} ${cy + py} ${tx} ${ty} Q ${cx - px} ${cy - py} ${cx} ${cy} Z`,
  );
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Ellipse rotated by `deg` degrees. */
export function oval(cx: number, cy: number, rx: number, ry: number, deg: number): SkPath {
  const a = (deg * Math.PI) / 180;
  const x1 = r1(cx + rx * Math.cos(a));
  const y1 = r1(cy + rx * Math.sin(a));
  const x2 = r1(cx - rx * Math.cos(a));
  const y2 = r1(cy - rx * Math.sin(a));
  return fromSvg(
    `M ${x1} ${y1} A ${rx} ${ry} ${deg} 1 0 ${x2} ${y2} A ${rx} ${ry} ${deg} 1 0 ${x1} ${y1} Z`,
  );
}

/** Puffy cloud with a flat bottom, `w` wide. */
export function cloud(cx: number, cy: number, w: number): SkPath {
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  return fromSvg(
    `M ${x0} ${cy} A ${w * 0.17} ${w * 0.17} 0 0 1 ${cx - w * 0.22} ${cy - w * 0.2} ` +
      `A ${w * 0.22} ${w * 0.22} 0 0 1 ${cx + w * 0.16} ${cy - w * 0.24} ` +
      `A ${w * 0.19} ${w * 0.19} 0 0 1 ${x1} ${cy} Z`,
  );
}

/** A little "v" bird. */
export const bird = (x: number, y: number, s: number) =>
  fromSvg(`M ${x - s} ${y} Q ${x - s / 2} ${y - s * 0.7} ${x} ${y} Q ${x + s / 2} ${y - s * 0.7} ${x + s} ${y}`);

/** Mirrors an SVG path (absolute M/L/C/Q/T/S/A/Z only) across the vertical line `x = cx`. */
export function mirrorSvg(d: string, cx = 500): string {
  return d.replace(/([MLCQTSAZ])([^MLCQTSAZ]*)/g, (_, cmd: string, args: string) => {
    const n = args.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    const out = n.map((v, i) => {
      if (cmd !== 'A') return i % 2 === 0 ? 2 * cx - v : v;
      const k = i % 7;
      if (k === 2) return -v;
      if (k === 4) return 1 - v;
      return k === 5 ? 2 * cx - v : v;
    });
    return `${cmd} ${out.join(' ')} `;
  });
}

/** Closed fluffy outline: `n` round bumps around an ellipse (manes, wool, blossoms). */
export function fluffy(cx: number, cy: number, rx: number, ry: number, n: number, rot = 0): SkPath {
  const pt = (i: number) => {
    const a = rot + (i * 2 * Math.PI) / n;
    return [r1(cx + Math.cos(a) * rx), r1(cy + Math.sin(a) * ry)];
  };
  let d = `M ${pt(0).join(' ')}`;
  for (let i = 0; i < n; i++) {
    const [x0, y0] = pt(i);
    const [x1, y1] = pt((i + 1) % n);
    const r = r1(Math.hypot(x1 - x0, y1 - y0) * 0.56);
    d += ` A ${r} ${r} 0 0 1 ${x1} ${y1}`;
  }
  return fromSvg(`${d} Z`);
}

/** Round highlight for an eye of radius `rx` × `ry`. */
export const eyeShine = (cx: number, cy: number, rx: number, ry: number): SkPath =>
  circle(cx + rx * 0.28, cy - ry * 0.38, rx * 0.36);

/** Four-pointed twinkle. */
export function sparkle(cx: number, cy: number, r: number): SkPath {
  const k = r * 0.16;
  return fromSvg(
    `M ${cx} ${cy - r} Q ${cx + k} ${cy - k} ${cx + r} ${cy} Q ${cx + k} ${cy + k} ${cx} ${cy + r} ` +
      `Q ${cx - k} ${cy + k} ${cx - r} ${cy} Q ${cx - k} ${cy - k} ${cx} ${cy - r} Z`,
  );
}

/** Moves an SVG path drawn around 0,0 (absolute M/L/C/Q/T/S/Z only) to `x, y` at scale `s`. */
export function place(d: string, x: number, y: number, s: number, flip = false): string {
  let i = 0;
  const src = flip ? mirrorSvg(d, 0) : d;
  return src.replace(/-?\d+(\.\d+)?/g, (n) => String(r1((i++ % 2 === 0 ? x : y) + Number(n) * s)));
}

/** Rounded petal / feather pointing along `angle`, from radius `r0` out to `len`, `w` half-wide. */
export function plume(cx: number, cy: number, angle: number, r0: number, len: number, w: number): SkPath {
  const c = Math.cos(angle);
  const n = Math.sin(angle);
  const at = (r: number, o: number) => `${r1(cx + c * r - n * o)} ${r1(cy + n * r + c * o)}`;
  const mid = r0 + (len - r0) * 0.55;
  return fromSvg(
    `M ${at(r0, -w * 0.3)} C ${at(mid, -w * 1.15)} ${at(len, -w * 1.05)} ${at(len, 0)} ` +
      `C ${at(len, w * 1.05)} ${at(mid, w * 1.15)} ${at(r0, w * 0.3)} Z`,
  );
}
