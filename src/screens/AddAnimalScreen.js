import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, Image, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAnimals } from '../services/AnimalContext';
import { COLORS, SPACING, RADIUS, ANIMAL_CATEGORIES, CONSERVATION_STATUS } from '../constants/theme';

export default function AddAnimalScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { addAnimal } = useAnimals();
  const prefill = route?.params?.prefill || {};

  const [form, setForm] = useState({
    commonName: prefill.commonName || '',
    scientificName: prefill.scientificName || '',
    category: prefill.category || '',
    conservationStatus: prefill.conservationStatus || '',
    habitat: prefill.habitat || '',
    diet: prefill.diet || '',
    geographicRange: prefill.geographicRange || '',
    averageLifespan: prefill.averageLifespan || '',
    averageWeight: prefill.averageWeight || '',
    averageLength: prefill.averageLength || '',
    description: prefill.description || '',
    funFact: prefill.funFact || '',
    notes: '',
    imageUri: prefill.imageUri || null,
  });

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Allow photo library access to add images.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      set('imageUri', result.assets[0].uri);
    }
  };

  const handleSave = () => {
    if (!form.commonName.trim()) {
      Alert.alert('Required', 'Please enter at least a common name.');
      return;
    }
    addAnimal(form);
    Alert.alert('Saved!', `${form.commonName} has been added to your collection.`, [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={24} color={COLORS.textSecondary} />
        </TouchableOpacity>
        <Text style={styles.title}>Add Animal</Text>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Image picker */}
        <TouchableOpacity style={styles.imagePicker} onPress={pickImage} activeOpacity={0.8}>
          {form.imageUri ? (
            <Image source={{ uri: form.imageUri }} style={styles.previewImage} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="camera" size={32} color={COLORS.textMuted} />
              <Text style={styles.imagePlaceholderText}>Add Photo</Text>
              <Text style={styles.imagePlaceholderSub}>Tap to select from library</Text>
            </View>
          )}
          {form.imageUri && (
            <View style={styles.changePhotoOverlay}>
              <Ionicons name="camera" size={20} color="white" />
              <Text style={styles.changePhotoText}>Change</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Section: Basic Info */}
        <SectionLabel title="Basic Information" required />
        <FormField
          label="Common Name *"
          placeholder="e.g. African Lion"
          value={form.commonName}
          onChangeText={(v) => set('commonName', v)}
        />
        <FormField
          label="Scientific Name"
          placeholder="e.g. Panthera leo"
          value={form.scientificName}
          onChangeText={(v) => set('scientificName', v)}
          italic
        />

        {/* Category picker */}
        <SectionLabel title="Category" />
        <View style={styles.chipGrid}>
          {ANIMAL_CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.catChip,
                form.category === cat.id && {
                  backgroundColor: cat.color + '25',
                  borderColor: cat.color + '80',
                },
              ]}
              onPress={() => set('category', cat.id)}
            >
              <Text style={styles.catChipEmoji}>{cat.icon}</Text>
              <Text style={[styles.catChipText, form.category === cat.id && { color: cat.color }]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Conservation Status */}
        <SectionLabel title="Conservation Status" />
        <View style={styles.chipGrid}>
          {CONSERVATION_STATUS.map((s) => (
            <TouchableOpacity
              key={s.id}
              style={[
                styles.statusChip,
                form.conservationStatus === s.id && {
                  backgroundColor: s.color + '25',
                  borderColor: s.color,
                },
              ]}
              onPress={() => set('conservationStatus', s.id)}
            >
              <View style={[styles.statusDot, { backgroundColor: s.color }]} />
              <Text style={[styles.statusChipText, form.conservationStatus === s.id && { color: s.color }]}>
                {s.id} - {s.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Habitat & Range */}
        <SectionLabel title="Habitat & Range" />
        <FormField
          label="Habitat"
          placeholder="e.g. Savanna, grasslands"
          value={form.habitat}
          onChangeText={(v) => set('habitat', v)}
        />
        <FormField
          label="Geographic Range"
          placeholder="e.g. Sub-Saharan Africa"
          value={form.geographicRange}
          onChangeText={(v) => set('geographicRange', v)}
        />

        {/* Physical */}
        <SectionLabel title="Physical Info" />
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <FormField
              label="Weight"
              placeholder="e.g. 180 kg"
              value={form.averageWeight}
              onChangeText={(v) => set('averageWeight', v)}
            />
          </View>
          <View style={{ flex: 1 }}>
            <FormField
              label="Size/Length"
              placeholder="e.g. 2.5 m"
              value={form.averageLength}
              onChangeText={(v) => set('averageLength', v)}
            />
          </View>
        </View>
        <FormField
          label="Lifespan"
          placeholder="e.g. 10-14 years in the wild"
          value={form.averageLifespan}
          onChangeText={(v) => set('averageLifespan', v)}
        />

        {/* Diet */}
        <SectionLabel title="Diet" />
        <FormField
          label="Diet"
          placeholder="e.g. Carnivore - primarily wildebeest"
          value={form.diet}
          onChangeText={(v) => set('diet', v)}
        />

        {/* Description */}
        <SectionLabel title="Description" />
        <FormField
          label="Description"
          placeholder="Describe this species..."
          value={form.description}
          onChangeText={(v) => set('description', v)}
          multiline
          numberOfLines={4}
        />
        <FormField
          label="Fun Fact"
          placeholder="An interesting fact about this animal..."
          value={form.funFact}
          onChangeText={(v) => set('funFact', v)}
          multiline
          numberOfLines={2}
        />

        {/* Personal notes */}
        <SectionLabel title="My Notes" />
        <FormField
          label="Personal Notes"
          placeholder="Where you saw it, conditions, behavior observed..."
          value={form.notes}
          onChangeText={(v) => set('notes', v)}
          multiline
          numberOfLines={3}
        />

        <View style={{ height: insets.bottom + 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function SectionLabel({ title }) {
  return <Text style={styles.sectionLabel}>{title}</Text>;
}

function FormField({ label, placeholder, value, onChangeText, multiline, numberOfLines, italic }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          multiline && styles.inputMultiline,
          italic && styles.inputItalic,
        ]}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        numberOfLines={numberOfLines}
        textAlignVertical={multiline ? 'top' : 'center'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  title: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '700' },
  saveBtn: {
    backgroundColor: COLORS.accent, borderRadius: RADIUS.full,
    paddingHorizontal: 18, paddingVertical: 8,
  },
  saveBtnText: { color: COLORS.background, fontWeight: '700', fontSize: 14 },
  scroll: { padding: SPACING.md },
  imagePicker: {
    height: 220, borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border,
    marginBottom: SPACING.md, overflow: 'hidden', position: 'relative',
  },
  previewImage: { width: '100%', height: '100%' },
  imagePlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  imagePlaceholderText: { color: COLORS.textSecondary, fontWeight: '600', fontSize: 15 },
  imagePlaceholderSub: { color: COLORS.textMuted, fontSize: 12 },
  changePhotoOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 10,
  },
  changePhotoText: { color: 'white', fontWeight: '600', fontSize: 13 },
  sectionLabel: {
    color: COLORS.textMuted, fontSize: 11, fontWeight: '700', letterSpacing: 1,
    textTransform: 'uppercase', marginBottom: SPACING.sm, marginTop: SPACING.sm,
  },
  field: { marginBottom: SPACING.sm },
  fieldLabel: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '500', marginBottom: 4 },
  input: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border,
    paddingHorizontal: SPACING.md, paddingVertical: 12,
    color: COLORS.textPrimary, fontSize: 14,
  },
  inputMultiline: { minHeight: 80, paddingTop: 12 },
  inputItalic: { fontStyle: 'italic' },
  row: { flexDirection: 'row', gap: SPACING.sm },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: SPACING.sm },
  catChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.full,
    borderWidth: 1, borderColor: COLORS.border,
    paddingHorizontal: 12, paddingVertical: 7,
  },
  catChipEmoji: { fontSize: 14 },
  catChipText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '500' },
  statusChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.full,
    borderWidth: 1, borderColor: COLORS.border,
    paddingHorizontal: 12, paddingVertical: 7,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusChipText: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '500' },
});
