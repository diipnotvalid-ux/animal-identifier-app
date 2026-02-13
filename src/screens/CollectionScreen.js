import React, { useState, useMemo } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, TextInput, Image, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAnimals } from '../services/AnimalContext';
import { COLORS, SPACING, RADIUS, ANIMAL_CATEGORIES, CONSERVATION_STATUS } from '../constants/theme';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 2;
const CARD_SIZE = (width - SPACING.md * 3) / COLUMN_COUNT;

export default function CollectionScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { animals, isFavorite, toggleFavorite } = useAnimals();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(route?.params?.filterCategory || null);
  const [sortBy, setSortBy] = useState('recent'); // recent | alpha | category

  const filtered = useMemo(() => {
    let list = [...animals];
    if (query.length > 0) {
      const q = query.toLowerCase();
      list = list.filter(
        (a) =>
          a.commonName?.toLowerCase().includes(q) ||
          a.scientificName?.toLowerCase().includes(q)
      );
    }
    if (selectedCategory) {
      list = list.filter((a) => a.category === selectedCategory);
    }
    if (sortBy === 'alpha') list.sort((a, b) => a.commonName?.localeCompare(b.commonName));
    else if (sortBy === 'category') list.sort((a, b) => (a.category || '').localeCompare(b.category || ''));
    return list;
  }, [animals, query, selectedCategory, sortBy]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Collection</Text>
        <Text style={styles.count}>{animals.length} species</Text>
      </View>

      {/* Search + Sort */}
      <View style={styles.controlsRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={16} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search..."
            placeholderTextColor={COLORS.textMuted}
            value={query}
            onChangeText={setQuery}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={styles.sortBtn}
          onPress={() => setSortBy((s) => (s === 'recent' ? 'alpha' : s === 'alpha' ? 'category' : 'recent'))}
        >
          <Ionicons name="swap-vertical" size={18} color={COLORS.accent} />
          <Text style={styles.sortLabel}>
            {sortBy === 'recent' ? 'Recent' : sortBy === 'alpha' ? 'A-Z' : 'Category'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Category filter chips */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterChip, !selectedCategory && styles.filterChipActive]}
          onPress={() => setSelectedCategory(null)}
        >
          <Text style={[styles.filterChipText, !selectedCategory && styles.filterChipTextActive]}>
            All
          </Text>
        </TouchableOpacity>
        {ANIMAL_CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[
              styles.filterChip,
              selectedCategory === cat.id && styles.filterChipActive,
              selectedCategory === cat.id && { borderColor: cat.color + '80', backgroundColor: cat.color + '20' },
            ]}
            onPress={() => setSelectedCategory((s) => (s === cat.id ? null : cat.id))}
          >
            <Text style={styles.filterEmoji}>{cat.icon}</Text>
            <Text style={[
              styles.filterChipText,
              selectedCategory === cat.id && { color: cat.color },
            ]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Grid */}
      {filtered.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🔍</Text>
          <Text style={styles.emptyTitle}>No animals found</Text>
          <Text style={styles.emptySubtitle}>
            {animals.length === 0
              ? 'Start by identifying your first animal!'
              : 'Try adjusting your filters'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          numColumns={COLUMN_COUNT}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <AnimalGridCard
              animal={item}
              isFav={isFavorite(item.id)}
              onPress={() => navigation.navigate('AnimalDetail', { animalId: item.id })}
              onFavPress={() => toggleFavorite(item.id)}
            />
          )}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { bottom: insets.bottom + 90 }]}
        onPress={() => navigation.navigate('Identify')}
      >
        <Ionicons name="add" size={28} color={COLORS.background} />
      </TouchableOpacity>
    </View>
  );
}

function AnimalGridCard({ animal, isFav, onPress, onFavPress }) {
  const cat = ANIMAL_CATEGORIES.find((c) => c.id === animal.category);
  const status = CONSERVATION_STATUS.find((s) => s.id === animal.conservationStatus);

  return (
    <TouchableOpacity style={styles.gridCard} onPress={onPress} activeOpacity={0.85}>
      {/* Image */}
      {animal.imageUri ? (
        <Image source={{ uri: animal.imageUri }} style={styles.gridImage} />
      ) : (
        <View style={[styles.gridImage, styles.gridImagePlaceholder]}>
          <Text style={{ fontSize: 40 }}>{cat?.icon || '🐾'}</Text>
        </View>
      )}

      {/* Fav button */}
      <TouchableOpacity style={styles.favBtn} onPress={onFavPress}>
        <Ionicons
          name={isFav ? 'heart' : 'heart-outline'}
          size={18}
          color={isFav ? COLORS.danger : 'rgba(255,255,255,0.7)'}
        />
      </TouchableOpacity>

      {/* Status dot */}
      {status && (
        <View style={[styles.statusDot, { backgroundColor: status.color }]} />
      )}

      {/* Info */}
      <View style={styles.gridInfo}>
        {cat && (
          <View style={styles.catBadge}>
            <Text style={styles.catBadgeText}>{cat.icon} {cat.label}</Text>
          </View>
        )}
        <Text style={styles.gridName} numberOfLines={1}>{animal.commonName}</Text>
        <Text style={styles.gridScientific} numberOfLines={1}>{animal.scientificName}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline',
    paddingHorizontal: SPACING.md, paddingTop: SPACING.md, paddingBottom: SPACING.xs,
  },
  title: { color: COLORS.textPrimary, fontSize: 24, fontWeight: '700' },
  count: { color: COLORS.textMuted, fontSize: 13 },
  controlsRow: {
    flexDirection: 'row', paddingHorizontal: SPACING.md,
    marginBottom: SPACING.sm, gap: SPACING.sm, alignItems: 'center',
  },
  searchBox: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border,
    paddingHorizontal: SPACING.md, height: 42,
  },
  searchInput: { flex: 1, color: COLORS.textPrimary, fontSize: 14 },
  sortBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border,
    paddingHorizontal: 12, paddingVertical: 10,
  },
  sortLabel: { color: COLORS.accent, fontSize: 12, fontWeight: '600' },
  filterRow: {
    flexDirection: 'row', flexWrap: 'nowrap',
    paddingHorizontal: SPACING.md, gap: 6,
    marginBottom: SPACING.md,
  },
  filterChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: RADIUS.full, backgroundColor: COLORS.surface,
    borderWidth: 1, borderColor: COLORS.border,
  },
  filterChipActive: { borderColor: COLORS.accent, backgroundColor: COLORS.accentGlow },
  filterChipText: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '500' },
  filterChipTextActive: { color: COLORS.accent },
  filterEmoji: { fontSize: 12 },
  grid: { paddingHorizontal: SPACING.md, paddingBottom: 140, gap: SPACING.sm },
  gridCard: {
    width: CARD_SIZE,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1, borderColor: COLORS.border,
    marginRight: SPACING.sm,
    marginBottom: 0,
  },
  gridImage: { width: '100%', height: CARD_SIZE, backgroundColor: COLORS.surfaceElevated },
  gridImagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  favBtn: {
    position: 'absolute', top: 8, right: 8,
    backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: RADIUS.full,
    width: 32, height: 32, alignItems: 'center', justifyContent: 'center',
  },
  statusDot: {
    position: 'absolute', top: 8, left: 8,
    width: 10, height: 10, borderRadius: 5,
    borderWidth: 1.5, borderColor: COLORS.background,
  },
  gridInfo: { padding: SPACING.sm },
  catBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.full, paddingHorizontal: 6, paddingVertical: 2,
    marginBottom: 4,
  },
  catBadgeText: { color: COLORS.textMuted, fontSize: 9, fontWeight: '600' },
  gridName: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '700' },
  gridScientific: { color: COLORS.textSecondary, fontSize: 10, fontStyle: 'italic', marginTop: 1 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  emptyEmoji: { fontSize: 52, marginBottom: SPACING.md },
  emptyTitle: { color: COLORS.textPrimary, fontSize: 18, fontWeight: '700', marginBottom: 8 },
  emptySubtitle: { color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
  fab: {
    position: 'absolute', right: SPACING.md,
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: COLORS.accent, alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.accent, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 10, elevation: 8,
  },
});
