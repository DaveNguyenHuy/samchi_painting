import { Group } from '@shopify/react-native-skia';
import type { Region } from '../coloring/pages';
import { ColoringArtwork } from './ColoringArtwork';

type Props = {
  regions: Region[];
  translateX: number;
  translateY: number;
  scale: number;
};

/** The black line art of a colouring page, drawn on top of the child's paint. */
export function ColoringOverlay({ regions, translateX, translateY, scale }: Props) {
  return (
    <Group transform={[{ translateX }, { translateY }, { scale }]}>
      <ColoringArtwork regions={regions} color="#1A1A1A" inkColor="#111111" lineWidth={7} outlineWidth={6} />
    </Group>
  );
}
