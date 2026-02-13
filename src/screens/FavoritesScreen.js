import React from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAnimals } from '../services/AnimalContext';
import { COLORS, SPACING, RADIUS, ANIMAL_CATEGORIES, CONSERVATION_STATUS } from '../constants/theme';

export default function FavoritesScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { getFavoriteAnimals, toggleFavorite } = useAnimals();
  const favorites = getFavoriteAnimals();

  if (favorites.length === 0) {
    return (
      <View style={[styles.container, styles.emptyContainer, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Text style={styles.title}>Favorites</Text>
        </View>
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🤍</Text>
          <Text style={styles.emptyTitle}>No favorites yet</Text>
          <Text style={styles.emptySubtitle}>
            Tap the heart icon on any animal card to save it here
          </Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            onPress={() => navigation.navigate('Collection')}
          >
            <Text style={styles.emptyBtnText}>Browse Collection</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Favorites</Text>
        <Text style={styles.count}>{favorites.length} saved</Text>
      </View>

      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <FavoriteCard
            animal={item}
            onPress={() => navigation.navigate('AnimalDetail', { animalId: item.id })}
            onRemove={() => toggleFavorite(item.id)}
          />
        )}
      />
    </View>
  );
}

function FavoriteCard({ animal, onPress, onRemove }) {
  const cat = ANIMAL_CATEGORIES.find((c) => c.id === animal.category);
  const status = CONSERVATION_STATUS.find((s) => s.id === animal.conservationStatus);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      {/* Left image */}
      <View style={styles.imageContainer}>
        {animal.imageUri ? (
          <Image source={{ uri: animal.imageUri }} style={styles.cardImage} />
        ) : (
          <View style={[styles.cardImage, styles.cardImagePlaceholder]}>
            <Text style={{ fontSize: 32 }}>{cat?.icon || '🐾'}</Text>
          </View>
        )}
      </View>

      {/* Info */}
      <View style={styles.cardInfo}>
        <View style={styles.cardTopRow}>
          {cat && (
            <View style={[styles.catBadge, { backgroundColor: cat.color + '20', borderColor: cat.color + '50' }]}>
              <Text style={{ fontSize: 10 }}>{cat.icon}</Text>
              <Text style={[styles.catLabel, { color: cat.color }]}>{cat.label}</Text>
            </View>
          )}
          {status && (
            <View style={[styles.statusBadge, { backgroundColor: status.color + '20' }]}>
              <View style={[styles.statusDot, { backgroundColor: status.color }]} />
              <Text style={[styles.statusText, { color: status.color }]}>{status.id}</Text>
            </View>
          )}
        </View>

        <Text style={styles.cardName} numberOfLines={1}>{animal.commonName}</Text>
        <Text style={styles.cardScientific} numberOfLines={1}>{animal.scientificName}</Text>

        {animal.habitat && (
          <View style={styles.habitatRow}>
            <Ionicons name="leaf-outline" size={11} color={COLORS.textMuted} />
            <Text style={styles.habitatText} numberOfLines={1}>{animal.habitat}</Text>
          </View>
        )}
      </View>

      {/* Actions */}
      <View style={styles.cardActions}>
        <TouchableOpacity onPress={onRemove} style={styles.heartBtn}>
          <Ionicons name="heart" size={20} color={COLORS.danger} />
        </TouchableOpacity>
        <TouchableOpacity onPress={onPress} style={styles.arrowBtn}>
          <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  emptyContainer: {},
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline',
    paddingHorizontal: SPACING.md, paddingTop: SPACING.md, paddingBottom: SPACING.sm,
  },
  title: { color: COLORS.textPrimary, fontSize: 24, fontWeight: '700' },
  count: { color: COLORS.textMuted, fontSize: 13 },
  list: { paddingHorizontal: SPACING.md, paddingBottom: 120, gap: SPACING.sm },
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden',
  },
  imageContainer: { width: 88, height: 88 },
  cardImage: { width: '100%', height: '100%' },
  cardImagePlaceholder: {
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center', justifyContent: 'center',
  },
  cardInfo: { flex: 1, paddingVertical: SPACING.sm, paddingHorizontal: SPACING.sm },
  cardTopRow: { flexDirection: 'row', gap: 6, marginBottom: 4 },
  catBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    borderRadius: RADIUS.full, borderWidth: 1,
    paddingHorizontal: 7, paddingVertical: 2,
  },
  catLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 0.5 },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    borderRadius: RADIUS.full, paddingHorizontal: 7, paddingVertical: 2,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 9, fontWeight: '700' },
  cardName: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '700' },
  cardScientific: { color: COLORS.textSecondary, fontSize: 11, fontStyle: 'italic', marginTop: 1 },
  habitatRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  habitatText: { color: COLORS.textMuted, fontSize: 11, flex: 1 },
  cardActions: { paddingRight: SPACING.sm, alignItems: 'center', gap: 8 },
  heartBtn: { padding: 6 },
  arrowBtn: { padding: 6 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  emptyEmoji: { fontSize: 64, marginBottom: SPACING.md },
  emptyTitle: { color: COLORS.textPrimary, fontSize: 20, fontWeight: '700', marginBottom: 8 },
  emptySubtitle: { color: COLORS.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: SPACING.lg },
  emptyBtn: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.full,
    borderWidth: 1, borderColor: COLORS.accent,
    paddingHorizontal: SPACING.xl, paddingVertical: 14,
  },
  emptyBtnText: { color: COLORS.accent, fontWeight: '700' },
});
