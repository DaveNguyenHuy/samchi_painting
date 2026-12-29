import { Fragment, useMemo } from 'react';
import { Group, Path, PathVerb } from 'react-native-skia';
import type { Region } from '../coloring/pages';

type Props = {
  regions: Region[];
  color: string;
  inkColor?: string;
  lineWidth: number;
  outlineWidth: number;
};

function isClosed(region: Region): boolean {
  if (region.kind !== 'fill') return false;
  let open = false;
  let closed = false;
  for (const [verb] of region.path.toCmds()) {
    if (verb === PathVerb.Move) {
      if (open) return false;
      open = true;
    } else if (verb === PathVerb.Close) {
      open = false;
      closed = true;
    }
  }
  return closed && !open;
}

export function ColoringArtwork({ regions, color, inkColor = color, lineWidth, outlineWidth }: Props) {
  const occludes = useMemo(() => regions.map((r) => r.mask || isClosed(r)), [regions]);

  return (
    // Keep the knockout confined to the line art, not the paint underneath.
    <Group layer>
      {regions.map((region, index) => (
        <Fragment key={region.id}>
          {occludes[index] && <Path path={region.path} color="#000000" blendMode="dstOut" />}
          {region.kind === 'ink' ? (
            <>
              <Path path={region.path} color={inkColor} />
              {region.shine && <Path path={region.shine} color="#FFFFFF" />}
            </>
          ) : (
            <Path
              path={region.path}
              color={color}
              style="stroke"
              strokeWidth={region.kind === 'line' ? lineWidth : outlineWidth}
              strokeJoin="round"
              strokeCap="round"
            />
          )}
        </Fragment>
      ))}
    </Group>
  );
}
