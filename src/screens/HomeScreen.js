import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, TextInput, Image, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAnimals } from '../services/AnimalContext';
import { COLORS, SPACING, RADIUS, ANIMAL_CATEGORIES } from '../constants/theme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.65;

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { animals, getFavoriteAnimals, searchAnimals } = useAnimals();
  const [query, setQuery] = useState('');

  const recent = animals.slice(0, 10);
  const favorites = getFavoriteAnimals().slice(0, 5);
  const searchResults = query.length > 1 ? searchAnimals(query) : [];

  const categoryCount = (catId) => animals.filter((a) => a.category === catId).length;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good hunting,</Text>
            <Text style={styles.title}>WildLens 🌿</Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate('AddAnimal', { prefill: null })}
          >
            <Ionicons name="add" size={24} color={COLORS.accent} />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchRow}>
          <Ionicons name="search" size={18} color={COLORS.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search species, habitats..."
            placeholderTextColor={COLORS.textMuted}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Search results */}
        {query.length > 1 && (
          <View style={styles.searchResults}>
            <Text style={styles.sectionTitle}>
              {searchResults.length} result{searchResults.length !== 1 ? 's' : ''}
            </Text>
            {searchResults.map((animal) => (
              <TouchableOpacity
                key={animal.id}
                style={styles.searchResultItem}
                onPress={() => navigation.navigate('AnimalDetail', { animalId: animal.id })}
              >
                {animal.imageUri ? (
                  <Image source={{ uri: animal.imageUri }} style={styles.searchThumb} />
                ) : (
                  <View style={[styles.searchThumb, styles.searchThumbPlaceholder]}>
                    <Text style={styles.searchThumbEmoji}>
                      {ANIMAL_CATEGORIES.find((c) => c.id === animal.category)?.icon || '🐾'}
                    </Text>
                  </View>
                )}
                <View style={styles.searchMeta}>
                  <Text style={styles.searchName}>{animal.commonName}</Text>
                  <Text style={styles.searchScientific}>{animal.scientificName}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
              </TouchableOpacity>
            ))}
            {searchResults.length === 0 && (
              <Text style={styles.emptyText}>No animals found for "{query}"</Text>
            )}
          </View>
        )}

        {/* Stats row */}
        {query.length === 0 && (
          <>
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{animals.length}</Text>
                <Text style={styles.statLabel}>Logged</Text>
              </View>
              <View style={[styles.statCard, styles.statCardAccent]}>
                <Text style={[styles.statNumber, styles.statNumberAccent]}>{favorites.length}</Text>
                <Text style={[styles.statLabel, { color: COLORS.accentLight }]}>Favorites</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>
                  {new Set(animals.map((a) => a.category)).size}
                </Text>
                <Text style={styles.statLabel}>Categories</Text>
              </View>
            </View>

            {/* Categories */}
            <Text style={styles.sectionTitle}>Browse by Category</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.categoriesScroll}
              contentContainerStyle={styles.categoriesContent}
            >
              {ANIMAL_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.categoryChip, { borderColor: cat.color + '60' }]}
                  onPress={() => navigation.navigate('Collection', { filterCategory: cat.id })}
                >
                  <Text style={styles.categoryEmoji}>{cat.icon}</Text>
                  <Text style={styles.categoryLabel}>{cat.label}</Text>
                  <View style={[styles.categoryCount, { backgroundColor: cat.color + '30' }]}>
                    <Text style={[styles.categoryCountText, { color: cat.color }]}>
                      {categoryCount(cat.id)}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Recent sightings */}
            {recent.length > 0 && (
              <>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Recent Sightings</Text>
                  <TouchableOpacity onPress={() => navigation.navigate('Collection')}>
                    <Text style={styles.seeAll}>See all</Text>
                  </TouchableOpacity>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.cardsScroll}
                >
                  {recent.map((animal) => (
                    <AnimalCard
                      key={animal.id}
                      animal={animal}
                      onPress={() => navigation.navigate('AnimalDetail', { animalId: animal.id })}
                    />
                  ))}
                </ScrollView>
              </>
            )}

            {/* Empty state */}
            {animals.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🦁</Text>
                <Text style={styles.emptyTitle}>No animals logged yet</Text>
                <Text style={styles.emptySubtitle}>
                  Tap the camera button below to identify your first species!
                </Text>
                <TouchableOpacity
                  style={styles.emptyBtn}
                  onPress={() => navigation.navigate('Identify')}
                >
                  <Text style={styles.emptyBtnText}>Start Identifying</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

function AnimalCard({ animal, onPress }) {
  const cat = ANIMAL_CATEGORIES.find((c) => c.id === animal.category);
  return (
    <TouchableOpacity style={styles.animalCard} onPress={onPress} activeOpacity={0.85}>
      {animal.imageUri ? (
        <Image source={{ uri: animal.imageUri }} style={styles.cardImage} />
      ) : (
        <View style={[styles.cardImage, styles.cardImagePlaceholder]}>
          <Text style={styles.cardEmoji}>{cat?.icon || '🐾'}</Text>
        </View>
      )}
      <LinearGradient colors={COLORS.gradientHero} style={styles.cardGradient}>
        <View style={styles.cardCategoryBadge}>
          <Text style={styles.cardCategoryText}>{cat?.label}</Text>
        </View>
        <Text style={styles.cardName} numberOfLines={1}>{animal.commonName}</Text>
        <Text style={styles.cardScientific} numberOfLines={1}>{animal.scientificName}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingBottom: 120 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  greeting: { color: COLORS.textSecondary, fontSize: 13, letterSpacing: 0.5 },
  title: { color: COLORS.textPrimary, fontSize: 26, fontWeight: '700', letterSpacing: -0.5 },
  addBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: COLORS.surface,
    borderWidth: 1, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    height: 46,
  },
  searchIcon: { marginRight: SPACING.sm },
  searchInput: { flex: 1, color: COLORS.textPrimary, fontSize: 15 },
  searchResults: { paddingHorizontal: SPACING.md },
  searchResultItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1, borderBottomColor: COLORS.borderLight,
  },
  searchThumb: { width: 44, height: 44, borderRadius: RADIUS.sm, marginRight: SPACING.sm },
  searchThumbPlaceholder: {
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center', justifyContent: 'center',
  },
  searchThumbEmoji: { fontSize: 20 },
  searchMeta: { flex: 1 },
  searchName: { color: COLORS.textPrimary, fontWeight: '600', fontSize: 14 },
  searchScientific: { color: COLORS.textSecondary, fontSize: 12, fontStyle: 'italic', marginTop: 2 },
  statsRow: {
    flexDirection: 'row', paddingHorizontal: SPACING.md,
    marginBottom: SPACING.lg, gap: SPACING.sm,
  },
  statCard: {
    flex: 1, backgroundColor: COLORS.surface, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border,
    paddingVertical: SPACING.md, alignItems: 'center',
  },
  statCardAccent: { borderColor: COLORS.accentDark, backgroundColor: COLORS.accentGlow },
  statNumber: { color: COLORS.textPrimary, fontSize: 24, fontWeight: '700' },
  statNumberAccent: { color: COLORS.accent },
  statLabel: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
  sectionTitle: {
    color: COLORS.textPrimary, fontSize: 16, fontWeight: '700',
    paddingHorizontal: SPACING.md, marginBottom: SPACING.sm,
  },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingRight: SPACING.md, marginBottom: SPACING.sm,
  },
  seeAll: { color: COLORS.accent, fontSize: 13, fontWeight: '600' },
  categoriesScroll: { marginBottom: SPACING.lg },
  categoriesContent: { paddingHorizontal: SPACING.md, gap: SPACING.sm },
  categoryChip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.surface, borderRadius: RADIUS.full,
    borderWidth: 1, paddingVertical: 8, paddingHorizontal: 14, gap: 6,
  },
  categoryEmoji: { fontSize: 16 },
  categoryLabel: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '500' },
  categoryCount: { borderRadius: RADIUS.full, paddingHorizontal: 7, paddingVertical: 2 },
  categoryCountText: { fontSize: 11, fontWeight: '700' },
  cardsScroll: { paddingHorizontal: SPACING.md, gap: SPACING.sm },
  animalCard: {
    width: CARD_WIDTH, height: CARD_WIDTH * 1.3,
    borderRadius: RADIUS.lg, overflow: 'hidden',
    backgroundColor: COLORS.surface,
  },
  cardImage: { ...StyleSheet.absoluteFillObject },
  cardImagePlaceholder: {
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center', justifyContent: 'center',
  },
  cardEmoji: { fontSize: 60 },
  cardGradient: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end', padding: SPACING.md,
  },
  cardCategoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(240,165,0,0.25)',
    borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 3,
    marginBottom: SPACING.xs, borderWidth: 1, borderColor: COLORS.accentDark,
  },
  cardCategoryText: { color: COLORS.accent, fontSize: 10, fontWeight: '700', letterSpacing: 0.8 },
  cardName: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '700' },
  cardScientific: { color: COLORS.textSecondary, fontSize: 12, fontStyle: 'italic', marginTop: 2 },
  emptyState: {
    alignItems: 'center', paddingTop: SPACING.xxl, paddingHorizontal: SPACING.xl,
  },
  emptyEmoji: { fontSize: 64, marginBottom: SPACING.md },
  emptyTitle: { color: COLORS.textPrimary, fontSize: 20, fontWeight: '700', marginBottom: SPACING.sm },
  emptySubtitle: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', lineHeight: 20 },
  emptyBtn: {
    marginTop: SPACING.lg, backgroundColor: COLORS.accent,
    borderRadius: RADIUS.full, paddingHorizontal: SPACING.xl, paddingVertical: 14,
  },
  emptyBtnText: { color: COLORS.background, fontWeight: '700', fontSize: 15 },
  emptyText: { color: COLORS.textMuted, fontSize: 14, paddingVertical: SPACING.md },
});
