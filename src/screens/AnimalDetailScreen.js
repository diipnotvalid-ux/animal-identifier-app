import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Image, Alert, Dimensions, Share,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAnimals } from '../services/AnimalContext';
import { COLORS, SPACING, RADIUS, ANIMAL_CATEGORIES, CONSERVATION_STATUS } from '../constants/theme';

const { width } = Dimensions.get('window');

export default function AnimalDetailScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { animalId } = route.params;
  const { getAnimalById, deleteAnimal, toggleFavorite, isFavorite, updateAnimal } = useAnimals();
  const animal = getAnimalById(animalId);
  const [activeTab, setActiveTab] = useState('overview'); // overview | stats | behavior

  if (!animal) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>Animal not found</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backLink}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const cat = ANIMAL_CATEGORIES.find((c) => c.id === animal.category);
  const status = CONSERVATION_STATUS.find((s) => s.id === animal.conservationStatus);
  const isFav = isFavorite(animal.id);

  const handleDelete = () => {
    Alert.alert(
      'Delete Animal',
      `Remove ${animal.commonName} from your collection?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteAnimal(animal.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `I spotted a ${animal.commonName} (${animal.scientificName})! 🦁 Identified with WildLens.`,
      });
    } catch (e) {}
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} bounces>
        {/* Hero image */}
        <View style={styles.heroContainer}>
          {animal.imageUri ? (
            <Image source={{ uri: animal.imageUri }} style={styles.heroImage} />
          ) : (
            <LinearGradient colors={COLORS.gradientCard} style={styles.heroImage}>
              <Text style={styles.heroEmoji}>{cat?.icon || '🐾'}</Text>
            </LinearGradient>
          )}
          <LinearGradient colors={COLORS.gradientHero} style={styles.heroGradient} />

          {/* Top bar */}
          <View style={[styles.heroTopBar, { paddingTop: insets.top + 8 }]}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
              <Ionicons name="chevron-down" size={22} color="white" />
            </TouchableOpacity>
            <View style={styles.heroTopActions}>
              <TouchableOpacity style={styles.iconBtn} onPress={handleShare}>
                <Ionicons name="share-outline" size={20} color="white" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={() => toggleFavorite(animal.id)}>
                <Ionicons
                  name={isFav ? 'heart' : 'heart-outline'}
                  size={20}
                  color={isFav ? COLORS.danger : 'white'}
                />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={handleDelete}>
                <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Hero name overlay */}
          <View style={styles.heroInfo}>
            <View style={styles.heroRow}>
              {cat && (
                <View style={[styles.heroCatBadge, { backgroundColor: cat.color + '30', borderColor: cat.color + '70' }]}>
                  <Text style={{ fontSize: 14 }}>{cat.icon}</Text>
                  <Text style={[styles.heroCatText, { color: cat.color }]}>{cat.label}</Text>
                </View>
              )}
              {status && (
                <View style={[styles.heroStatusBadge, { backgroundColor: status.color + '30', borderColor: status.color + '60' }]}>
                  <View style={[styles.heroStatusDot, { backgroundColor: status.color }]} />
                  <Text style={[styles.heroStatusText, { color: status.color }]}>{status.label}</Text>
                </View>
              )}
            </View>
            <Text style={styles.heroCommonName}>{animal.commonName}</Text>
            <Text style={styles.heroScientific}>{animal.scientificName}</Text>
          </View>
        </View>

        {/* Tab selector */}
        <View style={styles.tabs}>
          {['overview', 'stats', 'behavior'].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.content}>
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <>
              {animal.description && (
                <Section title="About">
                  <Text style={styles.descText}>{animal.description}</Text>
                </Section>
              )}

              <Section title="Habitat & Range">
                <InfoRow icon="leaf-outline" label="Habitat" value={animal.habitat} />
                <InfoRow icon="globe-outline" label="Geographic Range" value={animal.geographicRange} />
              </Section>

              <Section title="Diet">
                <InfoRow icon="nutrition-outline" label="Diet Type" value={animal.diet} />
              </Section>

              {animal.funFact && (
                <View style={styles.funFactCard}>
                  <View style={styles.funFactHeader}>
                    <Text style={styles.funFactIcon}>💡</Text>
                    <Text style={styles.funFactTitle}>Did You Know?</Text>
                  </View>
                  <Text style={styles.funFactText}>{animal.funFact}</Text>
                </View>
              )}

              {animal.notes && (
                <Section title="My Notes">
                  <Text style={styles.notesText}>{animal.notes}</Text>
                </Section>
              )}
            </>
          )}

          {/* STATS TAB */}
          {activeTab === 'stats' && (
            <>
              <Section title="Physical Characteristics">
                <StatRow label="Average Weight" value={animal.averageWeight} icon="barbell-outline" />
                <StatRow label="Average Length/Size" value={animal.averageLength} icon="resize-outline" />
                <StatRow label="Average Lifespan" value={animal.averageLifespan} icon="hourglass-outline" />
              </Section>

              {status && (
                <Section title="Conservation Status">
                  <View style={[styles.conservCard, { borderColor: status.color + '50', backgroundColor: status.color + '10' }]}>
                    <View style={styles.conservHeader}>
                      <View style={[styles.conservStatusBadge, { backgroundColor: status.color }]}>
                        <Text style={styles.conservStatusCode}>{status.id}</Text>
                      </View>
                      <Text style={[styles.conservStatusLabel, { color: status.color }]}>{status.label}</Text>
                    </View>
                    <Text style={styles.conservDesc}>
                      {getConservationDescription(status.id)}
                    </Text>
                  </View>
                </Section>
              )}

              <Section title="Identification Info">
                {animal.identificationNotes && (
                  <InfoRow icon="eye-outline" label="How Identified" value={animal.identificationNotes} />
                )}
                {animal.confidence && (
                  <InfoRow
                    icon="checkmark-circle-outline"
                    label="AI Confidence"
                    value={animal.confidence.charAt(0).toUpperCase() + animal.confidence.slice(1)}
                  />
                )}
                <InfoRow
                  icon="calendar-outline"
                  label="Date Logged"
                  value={new Date(animal.createdAt).toLocaleDateString('en-US', {
                    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                  })}
                />
              </Section>
            </>
          )}

          {/* BEHAVIOR TAB */}
          {activeTab === 'behavior' && (
            <>
              {animal.behaviorTraits && animal.behaviorTraits.length > 0 && (
                <Section title="Behavior Traits">
                  <View style={styles.traitsGrid}>
                    {animal.behaviorTraits.map((trait, i) => (
                      <View key={i} style={styles.traitChip}>
                        <Text style={styles.traitText}>{trait}</Text>
                      </View>
                    ))}
                  </View>
                </Section>
              )}

              {animal.socialStructure && (
                <Section title="Social Structure">
                  <Text style={styles.descText}>{animal.socialStructure}</Text>
                </Section>
              )}

              {animal.reproductionInfo && (
                <Section title="Reproduction">
                  <Text style={styles.descText}>{animal.reproductionInfo}</Text>
                </Section>
              )}

              {animal.interestingBehaviors && (
                <Section title="Interesting Behaviors">
                  <Text style={styles.descText}>{animal.interestingBehaviors}</Text>
                </Section>
              )}

              {animal.threats && animal.threats.length > 0 && (
                <Section title="Threats">
                  {animal.threats.map((threat, i) => (
                    <View key={i} style={styles.threatRow}>
                      <Ionicons name="warning-outline" size={14} color={COLORS.warning} />
                      <Text style={styles.threatText}>{threat}</Text>
                    </View>
                  ))}
                </Section>
              )}

              {animal.conservationEfforts && (
                <Section title="Conservation Efforts">
                  <Text style={styles.descText}>{animal.conservationEfforts}</Text>
                </Section>
              )}
            </>
          )}
        </View>

        <View style={{ height: insets.bottom + 40 }} />
      </ScrollView>
    </View>
  );
}

function Section({ title, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionContent}>{children}</View>
    </View>
  );
}

function InfoRow({ icon, label, value }) {
  if (!value) return null;
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIconBox}>
        <Ionicons name={icon} size={16} color={COLORS.accent} />
      </View>
      <View style={styles.infoText}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

function StatRow({ icon, label, value }) {
  if (!value) return null;
  return (
    <View style={styles.statRow}>
      <View style={styles.statLeft}>
        <Ionicons name={icon} size={16} color={COLORS.textMuted} />
        <Text style={styles.statLabel}>{label}</Text>
      </View>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function getConservationDescription(code) {
  const descriptions = {
    LC: 'Species has been evaluated and does not qualify for a more at-risk category.',
    NT: 'Species is close to qualifying for or is likely to qualify for a threatened category.',
    VU: 'Species faces a high risk of extinction in the wild if circumstances continue.',
    EN: 'Species faces a very high risk of extinction in the wild in the near future.',
    CR: 'Species faces an extremely high risk of extinction in the wild in the immediate future.',
    EW: 'Species survives only in captivity, cultivation, or outside its native range.',
    EX: 'Species is no longer known to exist anywhere in the world.',
    DD: 'Insufficient data to assess the species\' risk of extinction.',
  };
  return descriptions[code] || '';
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { alignItems: 'center', justifyContent: 'center' },
  heroContainer: { height: width * 0.9, position: 'relative' },
  heroImage: {
    width: '100%', height: '100%',
    alignItems: 'center', justifyContent: 'center',
  },
  heroEmoji: { fontSize: 80 },
  heroGradient: { ...StyleSheet.absoluteFillObject },
  heroTopBar: {
    position: 'absolute', top: 0, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: SPACING.md, zIndex: 10,
  },
  heroTopActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center', justifyContent: 'center',
  },
  heroInfo: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    padding: SPACING.md,
  },
  heroRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  heroCatBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    borderRadius: RADIUS.full, borderWidth: 1,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  heroCatText: { fontSize: 11, fontWeight: '700' },
  heroStatusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    borderRadius: RADIUS.full, borderWidth: 1,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  heroStatusDot: { width: 6, height: 6, borderRadius: 3 },
  heroStatusText: { fontSize: 11, fontWeight: '600' },
  heroCommonName: { color: 'white', fontSize: 26, fontWeight: '800', textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } },
  heroScientific: { color: 'rgba(255,255,255,0.7)', fontSize: 14, fontStyle: 'italic', marginTop: 2 },
  tabs: {
    flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: COLORS.border,
    paddingHorizontal: SPACING.md,
  },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.accent },
  tabText: { color: COLORS.textMuted, fontSize: 13, fontWeight: '600' },
  tabTextActive: { color: COLORS.accent },
  content: { padding: SPACING.md },
  section: { marginBottom: SPACING.lg },
  sectionTitle: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: SPACING.sm, textTransform: 'uppercase' },
  sectionContent: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden',
  },
  descText: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 22, padding: SPACING.md },
  infoRow: {
    flexDirection: 'row', alignItems: 'flex-start', padding: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: COLORS.borderLight,
  },
  infoIconBox: {
    width: 32, height: 32, borderRadius: RADIUS.sm,
    backgroundColor: COLORS.accentGlow, alignItems: 'center', justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  infoText: { flex: 1 },
  infoLabel: { color: COLORS.textMuted, fontSize: 11, fontWeight: '600', marginBottom: 2 },
  infoValue: { color: COLORS.textPrimary, fontSize: 14 },
  statRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderBottomWidth: 1, borderBottomColor: COLORS.borderLight,
  },
  statLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statLabel: { color: COLORS.textSecondary, fontSize: 13 },
  statValue: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '600' },
  funFactCard: {
    backgroundColor: COLORS.accentGlow, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.accentDark + '60',
    padding: SPACING.md, marginBottom: SPACING.lg,
  },
  funFactHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  funFactIcon: { fontSize: 18 },
  funFactTitle: { color: COLORS.accent, fontWeight: '700', fontSize: 14 },
  funFactText: { color: COLORS.textPrimary, fontSize: 14, lineHeight: 22 },
  notesText: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 22, padding: SPACING.md },
  conservCard: { borderRadius: RADIUS.lg, borderWidth: 1, padding: SPACING.md },
  conservHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  conservStatusBadge: { borderRadius: RADIUS.sm, paddingHorizontal: 10, paddingVertical: 4 },
  conservStatusCode: { color: 'white', fontWeight: '800', fontSize: 14 },
  conservStatusLabel: { fontSize: 16, fontWeight: '700' },
  conservDesc: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 20 },
  traitsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: SPACING.md },
  traitChip: {
    backgroundColor: COLORS.surfaceElevated, borderRadius: RADIUS.full,
    paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: COLORS.border,
  },
  traitText: { color: COLORS.textSecondary, fontSize: 12 },
  threatRow: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderBottomWidth: 1, borderBottomColor: COLORS.borderLight,
  },
  threatText: { color: COLORS.textSecondary, fontSize: 13, flex: 1 },
  errorText: { color: COLORS.textSecondary, fontSize: 16 },
  backLink: { color: COLORS.accent, marginTop: 12 },
});
