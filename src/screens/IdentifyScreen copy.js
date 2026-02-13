import React, { useState, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ActivityIndicator, Image, Alert, Dimensions, ScrollView,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { identifyAnimal, fileUriToBase64 } from '../services/aiService';
import { useAnimals } from '../services/AnimalContext';
import { COLORS, SPACING, RADIUS, ANIMAL_CATEGORIES, CONSERVATION_STATUS } from '../constants/theme';

const { width, height } = Dimensions.get('window');

export default function IdentifyScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState('options'); // options | camera | preview | result
  const [capturedImage, setCapturedImage] = useState(null);
  const [isIdentifying, setIsIdentifying] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const cameraRef = useRef(null);
  const { addAnimal } = useAnimals();

  const takePicture = async () => {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
      setCapturedImage(photo.uri);
      setMode('preview');
    } catch (e) {
      Alert.alert('Error', 'Failed to take picture');
    }
  };

  const pickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow photo library access to upload images.');
      return;
    }
    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!pickerResult.canceled && pickerResult.assets[0]) {
      setCapturedImage(pickerResult.assets[0].uri);
      setMode('preview');
    }
  };

  const identify = async () => {
    if (!capturedImage) return;
    setIsIdentifying(true);
    setError(null);
    try {
      const base64 = await fileUriToBase64(capturedImage);
      const identification = await identifyAnimal(base64, 'image/jpeg');
      setResult(identification);
      setMode('result');
    } catch (e) {
      setError(e.message || 'Identification failed. Please try again.');
    } finally {
      setIsIdentifying(false);
    }
  };

  const saveToCollection = () => {
    if (!result) return;
    const animal = {
      ...result,
      imageUri: capturedImage,
      notes: '',
      location: null,
    };
    const saved = addAnimal(animal);
    Alert.alert(
      '✅ Saved!',
      `${result.commonName} has been added to your collection.`,
      [
        { text: 'View Details', onPress: () => {
          resetFlow();
          navigation.navigate('AnimalDetail', { animalId: saved.id });
        }},
        { text: 'Identify Another', onPress: resetFlow },
      ]
    );
  };

  const resetFlow = () => {
    setMode('options');
    setCapturedImage(null);
    setResult(null);
    setError(null);
  };

  // Camera permission flow
  if (mode === 'camera') {
    if (!permission) return <View style={styles.container} />;
    if (!permission.granted) {
      return (
        <View style={[styles.container, styles.centered, { paddingTop: insets.top }]}>
          <Ionicons name="camera-off-outline" size={64} color={COLORS.textMuted} />
          <Text style={styles.permTitle}>Camera Access Needed</Text>
          <Text style={styles.permSubtitle}>Grant camera permission to identify animals.</Text>
          <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
            <Text style={styles.permBtnText}>Allow Camera</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setMode('options')} style={{ marginTop: 12 }}>
            <Text style={styles.backLink}>← Back</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.container}>
        <CameraView ref={cameraRef} style={styles.camera}>
          {/* Top bar */}
          <LinearGradient colors={['rgba(0,0,0,0.7)', 'transparent']} style={styles.camTop}>
            <View style={{ paddingTop: insets.top + 8, paddingHorizontal: SPACING.md }}>
              <TouchableOpacity onPress={() => setMode('options')}>
                <Ionicons name="close" size={28} color="white" />
              </TouchableOpacity>
              <Text style={styles.camHint}>Frame the animal clearly</Text>
            </View>
          </LinearGradient>

          {/* Viewfinder overlay */}
          <View style={styles.viewfinderContainer}>
            <View style={styles.viewfinder}>
              <View style={[styles.corner, styles.cornerTL]} />
              <View style={[styles.corner, styles.cornerTR]} />
              <View style={[styles.corner, styles.cornerBL]} />
              <View style={[styles.corner, styles.cornerBR]} />
            </View>
          </View>

          {/* Bottom controls */}
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={styles.camBottom}>
            <View style={[styles.camControls, { paddingBottom: insets.bottom + 20 }]}>
              <TouchableOpacity onPress={pickFromGallery} style={styles.camSideBtn}>
                <Ionicons name="images-outline" size={28} color="white" />
                <Text style={styles.camSideLabel}>Gallery</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={takePicture} style={styles.shutterBtn}>
                <View style={styles.shutterInner} />
              </TouchableOpacity>
              <View style={styles.camSideBtn} />
            </View>
          </LinearGradient>
        </CameraView>
      </View>
    );
  }

  // Preview screen
  if (mode === 'preview') {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.previewHeader}>
          <TouchableOpacity onPress={resetFlow}>
            <Ionicons name="close" size={26} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.previewTitle}>Preview</Text>
          <View style={{ width: 26 }} />
        </View>

        <Image source={{ uri: capturedImage }} style={styles.previewImage} resizeMode="cover" />

        {error && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={[styles.previewActions, { paddingBottom: insets.bottom + 16 }]}>
          <TouchableOpacity style={styles.retakeBtn} onPress={() => setMode('camera')}>
            <Ionicons name="refresh" size={18} color={COLORS.textSecondary} />
            <Text style={styles.retakeBtnText}>Retake</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.identifyBtn, isIdentifying && { opacity: 0.7 }]}
            onPress={identify}
            disabled={isIdentifying}
          >
            {isIdentifying ? (
              <>
                <ActivityIndicator size="small" color={COLORS.background} />
                <Text style={styles.identifyBtnText}>Identifying...</Text>
              </>
            ) : (
              <>
                <Ionicons name="search" size={18} color={COLORS.background} />
                <Text style={styles.identifyBtnText}>Identify Animal</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Result screen
  if (mode === 'result' && result) {
    const cat = ANIMAL_CATEGORIES.find((c) => c.id === result.category);
    const status = CONSERVATION_STATUS.find((s) => s.id === result.conservationStatus);
    return (
      <ScrollView style={[styles.container, { paddingTop: insets.top }]} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.resultHeader}>
          <TouchableOpacity onPress={resetFlow}>
            <Ionicons name="close" size={26} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.previewTitle}>Identified!</Text>
          <View style={{ width: 26 }} />
        </View>

        {/* Image */}
        <View style={styles.resultImageContainer}>
          <Image source={{ uri: capturedImage }} style={styles.resultImage} resizeMode="cover" />
          {result.confidence && (
            <View style={[
              styles.confidenceBadge,
              result.confidence === 'high' ? styles.badgeHigh :
              result.confidence === 'medium' ? styles.badgeMed : styles.badgeLow
            ]}>
              <Text style={styles.confidenceText}>
                {result.confidence === 'high' ? '✓ High' : result.confidence === 'medium' ? '~ Medium' : '? Low'} Confidence
              </Text>
            </View>
          )}
        </View>

        {/* Info card */}
        <View style={styles.resultCard}>
          <View style={styles.resultNameRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.resultCommonName}>{result.commonName}</Text>
              <Text style={styles.resultScientific}>{result.scientificName}</Text>
            </View>
            {cat && (
              <View style={[styles.resultCatBadge, { backgroundColor: cat.color + '25', borderColor: cat.color + '60' }]}>
                <Text style={{ fontSize: 20 }}>{cat.icon}</Text>
              </View>
            )}
          </View>

          {status && (
            <View style={[styles.statusBadge, { backgroundColor: status.color + '20', borderColor: status.color + '50' }]}>
              <View style={[styles.statusDot, { backgroundColor: status.color }]} />
              <Text style={[styles.statusText, { color: status.color }]}>
                {status.label} ({result.conservationStatus})
              </Text>
            </View>
          )}

          <Text style={styles.resultDesc}>{result.description}</Text>

          {/* Quick facts */}
          <View style={styles.factsGrid}>
            {result.habitat && <FactChip icon="leaf-outline" label="Habitat" value={result.habitat} />}
            {result.diet && <FactChip icon="nutrition-outline" label="Diet" value={result.diet} />}
            {result.averageLifespan && <FactChip icon="hourglass-outline" label="Lifespan" value={result.averageLifespan} />}
            {result.geographicRange && <FactChip icon="globe-outline" label="Range" value={result.geographicRange} />}
          </View>

          {result.funFact && (
            <View style={styles.funFactBox}>
              <Text style={styles.funFactLabel}>💡 Fun Fact</Text>
              <Text style={styles.funFactText}>{result.funFact}</Text>
            </View>
          )}

          {result.behaviorTraits && result.behaviorTraits.length > 0 && (
            <View style={styles.traitsRow}>
              {result.behaviorTraits.map((trait, i) => (
                <View key={i} style={styles.traitTag}>
                  <Text style={styles.traitText}>{trait}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Actions */}
        <View style={[styles.resultActions, { paddingBottom: insets.bottom + 24 }]}>
          <TouchableOpacity style={styles.saveBtn} onPress={saveToCollection}>
            <Ionicons name="bookmark" size={20} color={COLORS.background} />
            <Text style={styles.saveBtnText}>Save to Collection</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tryAgainBtn} onPress={resetFlow}>
            <Text style={styles.tryAgainText}>Try Another</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // Default: Options screen
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.optionsHeader}>
        <Text style={styles.optionsTitle}>Identify Species</Text>
        <Text style={styles.optionsSubtitle}>
          Photograph or upload an animal image to get instant AI-powered species identification
        </Text>
      </View>

      <View style={styles.optionCards}>
        <TouchableOpacity
          style={styles.optionCard}
          onPress={() => setMode('camera')}
          activeOpacity={0.8}
        >
          <LinearGradient colors={[COLORS.accentDark, COLORS.accent]} style={styles.optionGradient}>
            <Ionicons name="camera" size={48} color={COLORS.background} />
            <Text style={styles.optionTitle}>Take Photo</Text>
            <Text style={styles.optionDesc}>Use your camera to photograph an animal</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionCard}
          onPress={pickFromGallery}
          activeOpacity={0.8}
        >
          <LinearGradient colors={[COLORS.surfaceElevated, COLORS.surface]} style={[styles.optionGradient, { borderWidth: 1, borderColor: COLORS.border }]}>
            <Ionicons name="images" size={48} color={COLORS.accent} />
            <Text style={styles.optionTitle}>Upload Image</Text>
            <Text style={styles.optionDesc}>Choose a photo from your gallery</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <View style={styles.optionTip}>
        <Ionicons name="bulb-outline" size={16} color={COLORS.accent} />
        <Text style={styles.optionTipText}>
          For best results, ensure the animal is clearly visible and well-lit
        </Text>
      </View>
    </View>
  );
}

function FactChip({ icon, label, value }) {
  return (
    <View style={styles.factChip}>
      <Ionicons name={icon} size={14} color={COLORS.accent} style={{ marginBottom: 4 }} />
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue} numberOfLines={2}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { alignItems: 'center', justifyContent: 'center' },

  // Camera
  camera: { flex: 1 },
  camTop: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10, paddingBottom: 40 },
  camHint: { color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginTop: 8, fontSize: 13 },
  viewfinderContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  viewfinder: { width: 250, height: 250, position: 'relative' },
  corner: { position: 'absolute', width: 24, height: 24, borderColor: COLORS.accent, borderWidth: 3 },
  cornerTL: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0 },
  cornerTR: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0 },
  cornerBL: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0 },
  cornerBR: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0 },
  camBottom: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  camControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingTop: 20 },
  camSideBtn: { alignItems: 'center', width: 60 },
  camSideLabel: { color: 'white', fontSize: 11, marginTop: 4 },
  shutterBtn: {
    width: 72, height: 72, borderRadius: 36,
    borderWidth: 3, borderColor: 'white',
    alignItems: 'center', justifyContent: 'center',
  },
  shutterInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: 'white' },

  // Permissions
  permTitle: { color: COLORS.textPrimary, fontSize: 20, fontWeight: '700', marginTop: SPACING.md },
  permSubtitle: { color: COLORS.textSecondary, textAlign: 'center', marginTop: 8, marginHorizontal: 40 },
  permBtn: {
    marginTop: SPACING.lg, backgroundColor: COLORS.accent,
    borderRadius: RADIUS.full, paddingHorizontal: 32, paddingVertical: 14,
  },
  permBtnText: { color: COLORS.background, fontWeight: '700' },
  backLink: { color: COLORS.accent, fontSize: 15 },

  // Preview
  previewHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
  },
  previewTitle: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '700' },
  previewImage: { width: width, height: width },
  errorBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginHorizontal: SPACING.md, marginTop: SPACING.sm,
    backgroundColor: 'rgba(248,81,73,0.15)',
    borderRadius: RADIUS.md, padding: SPACING.md,
    borderWidth: 1, borderColor: COLORS.danger + '50',
  },
  errorText: { color: COLORS.danger, flex: 1, fontSize: 13 },
  previewActions: {
    flexDirection: 'row', paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md, gap: SPACING.sm,
  },
  retakeBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.md,
    paddingVertical: 15, borderWidth: 1, borderColor: COLORS.border,
  },
  retakeBtnText: { color: COLORS.textSecondary, fontWeight: '600' },
  identifyBtn: {
    flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: COLORS.accent, borderRadius: RADIUS.md, paddingVertical: 15,
  },
  identifyBtnText: { color: COLORS.background, fontWeight: '700', fontSize: 15 },

  // Result
  resultHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
  },
  resultImageContainer: { position: 'relative' },
  resultImage: { width: width, height: width * 0.65 },
  confidenceBadge: {
    position: 'absolute', bottom: 12, right: 12,
    borderRadius: RADIUS.full, paddingHorizontal: 12, paddingVertical: 5,
  },
  badgeHigh: { backgroundColor: 'rgba(63,185,80,0.9)' },
  badgeMed: { backgroundColor: 'rgba(210,153,34,0.9)' },
  badgeLow: { backgroundColor: 'rgba(248,81,73,0.9)' },
  confidenceText: { color: 'white', fontWeight: '700', fontSize: 12 },
  resultCard: {
    backgroundColor: COLORS.surface, margin: SPACING.md,
    borderRadius: RADIUS.lg, padding: SPACING.md,
    borderWidth: 1, borderColor: COLORS.border,
  },
  resultNameRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: SPACING.sm },
  resultCommonName: { color: COLORS.textPrimary, fontSize: 22, fontWeight: '700' },
  resultScientific: { color: COLORS.textSecondary, fontSize: 14, fontStyle: 'italic', marginTop: 2 },
  resultCatBadge: {
    width: 50, height: 50, borderRadius: RADIUS.md,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, marginLeft: SPACING.sm,
  },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    alignSelf: 'flex-start', borderRadius: RADIUS.full,
    paddingHorizontal: 12, paddingVertical: 5,
    borderWidth: 1, marginBottom: SPACING.md,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontWeight: '600', fontSize: 12 },
  resultDesc: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 22, marginBottom: SPACING.md },
  factsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: SPACING.md },
  factChip: {
    flex: 1, minWidth: '45%',
    backgroundColor: COLORS.surfaceElevated, borderRadius: RADIUS.md,
    padding: SPACING.sm, borderWidth: 1, borderColor: COLORS.border,
  },
  factLabel: { color: COLORS.textMuted, fontSize: 10, fontWeight: '700', letterSpacing: 0.8, marginBottom: 2 },
  factValue: { color: COLORS.textPrimary, fontSize: 12 },
  funFactBox: {
    backgroundColor: COLORS.accentGlow, borderRadius: RADIUS.md,
    padding: SPACING.md, borderWidth: 1, borderColor: COLORS.accentDark + '60',
    marginBottom: SPACING.md,
  },
  funFactLabel: { color: COLORS.accent, fontWeight: '700', fontSize: 12, marginBottom: 6 },
  funFactText: { color: COLORS.textPrimary, fontSize: 13, lineHeight: 20 },
  traitsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  traitTag: {
    backgroundColor: COLORS.surfaceElevated, borderRadius: RADIUS.full,
    paddingHorizontal: 10, paddingVertical: 4,
    borderWidth: 1, borderColor: COLORS.border,
  },
  traitText: { color: COLORS.textSecondary, fontSize: 12 },
  resultActions: { paddingHorizontal: SPACING.md, gap: SPACING.sm },
  saveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: COLORS.accent, borderRadius: RADIUS.md, paddingVertical: 16,
  },
  saveBtnText: { color: COLORS.background, fontWeight: '700', fontSize: 15 },
  tryAgainBtn: {
    alignItems: 'center', paddingVertical: 14,
    borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border,
  },
  tryAgainText: { color: COLORS.textSecondary, fontWeight: '600' },

  // Options
  optionsHeader: { padding: SPACING.lg, paddingBottom: SPACING.md },
  optionsTitle: { color: COLORS.textPrimary, fontSize: 28, fontWeight: '700', marginBottom: 8 },
  optionsSubtitle: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 22 },
  optionCards: { paddingHorizontal: SPACING.md, gap: SPACING.sm },
  optionCard: { borderRadius: RADIUS.lg, overflow: 'hidden' },
  optionGradient: { padding: SPACING.xl, alignItems: 'center', borderRadius: RADIUS.lg, gap: 8 },
  optionTitle: { color: COLORS.textPrimary, fontSize: 20, fontWeight: '700' },
  optionDesc: { color: 'rgba(255,255,255,0.6)', textAlign: 'center', fontSize: 13 },
  optionTip: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg,
  },
  optionTipText: { color: COLORS.textSecondary, fontSize: 13, flex: 1 },
});
