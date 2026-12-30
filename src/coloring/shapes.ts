import { Skia, type SkPath } from 'react-native-skia';

/** Pages are drawn in a square of this size. */
export const PAGE_SIZE = 1000;

export function fromSvg(d: string): SkPath {
  return Skia.Path.MakeFromSVGString(d) ?? Skia.PathBuilder.Make().build();
}
