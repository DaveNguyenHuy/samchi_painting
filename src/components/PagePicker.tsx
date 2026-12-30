import { useEffect, useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Canvas, Group } from 'react-native-skia';
import { ColoringArtwork } from './ColoringArtwork';
import { RailButton } from './RailButton';
import { COLORS } from '../theme';
import { PAGES, regionsFor, type ColoringPage } from '../coloring/pages';
import { groupOf, PAGE_GROUPS } from '../coloring/groups';
import { PAGE_SIZE } from '../coloring/shapes';

const THUMB = 160;
const INDEX_BY_ID = new Map(PAGES.map((p, i) => [p.id, i]));

function PageThumb({ page }: { page: ColoringPage }) {
  const regions = useMemo(() => regionsFor(page), [page]);
  const s = THUMB / PAGE_SIZE;
  return (
    <Canvas style={{ width: THUMB, height: THUMB }}>
      <Group transform={[{ scale: s }]}>
        <ColoringArtwork regions={regions} color="#2B2B2B" lineWidth={13} outlineWidth={11} />
      </Group>
    </Canvas>
  );
}

type Props = {
  visible: boolean;
  currentIndex: number;
  onPick: (index: number) => void;
  onClose: () => void;
};

export function PagePicker({ visible, currentIndex, onPick, onClose }: Props) {
  const currentId = PAGES[currentIndex].id;
  const [group, setGroup] = useState(() => groupOf(currentId));

  // Always open on the group of the picture being coloured.
  useEffect(() => {
    if (visible) setGroup(groupOf(currentId));
  }, [visible, currentId]);

  const pages = useMemo(
    () => group.pages.flatMap((id) => PAGES[INDEX_BY_ID.get(id) ?? -1] ?? []),
    [group],
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
      supportedOrientations={['landscape', 'landscape-left', 'landscape-right']}
    >
      <SafeAreaView style={styles.root} edges={['top', 'bottom', 'left', 'right']}>
        <View style={styles.header}>
          <Text style={styles.title}>Chọn tranh để tô 🎨</Text>
          <RailButton icon="close" onPress={onClose} />
        </View>
        <View style={styles.body}>
          <ScrollView
            style={styles.groups}
            contentContainerStyle={styles.groupList}
            showsVerticalScrollIndicator={false}
          >
            {PAGE_GROUPS.map((g) => {
              const on = g.id === group.id;
              return (
                <Pressable
                  key={g.id}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  style={[styles.group, on && styles.groupOn]}
                  onPress={() => setGroup(g)}
                >
                  <Text style={styles.groupEmoji}>{g.emoji}</Text>
                  <Text style={[styles.groupName, on && styles.groupNameOn]} numberOfLines={1}>
                    {g.title}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <FlatList
            key={group.id}
            style={styles.pages}
            data={pages}
            keyExtractor={(p) => p.id}
            numColumns={4}
            contentContainerStyle={styles.grid}
            columnWrapperStyle={styles.row}
            initialNumToRender={12}
            renderItem={({ item }) => (
              <Pressable
                style={[styles.tile, item.id === currentId && styles.tileOn]}
                onPress={() => {
                  onPick(INDEX_BY_ID.get(item.id) ?? 0);
                  onClose();
                }}
              >
                <View style={styles.thumbBox}>
                  <PageThumb page={item} />
                </View>
                <Text style={styles.name} numberOfLines={1}>
                  {item.emoji} {item.title}
                </Text>
              </Pressable>
            )}
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg, paddingHorizontal: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  title: { fontSize: 26, fontWeight: '800', color: COLORS.ink },
  body: { flex: 1, flexDirection: 'row', gap: 16 },
  groups: { width: 176, flexGrow: 0 },
  groupList: { gap: 6, paddingBottom: 24 },
  group: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  groupOn: { backgroundColor: COLORS.coloring },
  groupEmoji: { fontSize: 26 },
  groupName: { flex: 1, fontSize: 16, fontWeight: '700', color: COLORS.inkSoft },
  groupNameOn: { color: COLORS.coloringInk },
  pages: { flex: 1 },
  grid: { paddingBottom: 24 },
  row: { gap: 12, marginBottom: 12 },
  tile: {
    flexBasis: 0,
    flexGrow: 1,
    maxWidth: '24%',
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 3,
    borderColor: COLORS.border,
    alignItems: 'center',
    paddingVertical: 8,
    gap: 4,
  },
  tileOn: { borderColor: COLORS.coloringInk, backgroundColor: '#F0EEFF' },
  thumbBox: {
    width: THUMB,
    height: THUMB,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontSize: 14, fontWeight: '700', color: COLORS.inkSoft },
});
