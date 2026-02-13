import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { identifyAnimal } from '../gemini';
import { COLORS } from '../constants/theme';

export default function IdentifyScreen() {
  const [stage, setStage] = useState('idle');
  const [image, setImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [result, setResult] = useState(null);
  const [errMsg, setErrMsg] = useState('');

  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.3,
      base64: true,
    });

    if (!res.canceled && res.assets[0]) {
      setImage(res.assets[0].uri);
      setImageBase64(res.assets[0].base64);
      setStage('preview');
      setResult(null);
      setErrMsg('');
    }
  };

  const takePhoto = async () => {
    const res = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.3,
      base64: true,
    });

    if (!res.canceled && res.assets[0]) {
      setImage(res.assets[0].uri);
      setImageBase64(res.assets[0].base64);
      setStage('preview');
      setResult(null);
      setErrMsg('');
    }
  };

  const identify = async () => {
    try {
      if (!imageBase64) {
        throw new Error('No image data found.');
      }

      if (imageBase64.length > 40000) {
        throw new Error('Image too large. Use lower quality image.');
      }

      setStage('loading');
      const data = await identifyAnimal(imageBase64, 'image/jpeg');

      alert('Identification Result111:', JSON.stringify(data));
      setResult(data);
      setStage('result');
    } catch (err) {
      setErrMsg(err.message);
      setStage('preview');
    }
  };

  if (stage === 'idle') {
    return (
      <SafeAreaView style={s.safe}>
        <ScrollView
          contentContainerStyle={s.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.idleWrap}>

            <View style={s.idleHead}>
              <Text style={s.idleTitle}>Identify Any Animal</Text>
              <Text style={s.idleSubtitle}>
                Upload or capture an image to identify animals instantly.
              </Text>
            </View>

            <View style={s.idleCenter}>
              <MaterialCommunityIcons
                name="image-search-outline"
                size={70}
                color={COLORS.accent}
              />
              <Text style={s.idleTip}>Clear photo = Better accuracy</Text>
            </View>

            <View style={s.idleBtns}>
              <TouchableOpacity style={s.bigBtn} onPress={takePhoto}>
                <MaterialCommunityIcons name="camera-outline" size={22} color="#0D1117" />
                <View style={s.bigBtnLabels}>
                  <Text style={s.bigBtnTitle}>Take a Photo</Text>
                  <Text style={s.bigBtnSub}>Use your camera</Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={22} color="#0D1117" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[s.bigBtn, s.bigBtnOutline]}
                onPress={pickImage}
              >
                <MaterialCommunityIcons name="image-outline" size={22} color={COLORS.accent} />
                <View style={s.bigBtnLabels}>
                  <Text style={[s.bigBtnTitle, { color: COLORS.text }]}>
                    Upload from Gallery
                  </Text>
                  <Text style={s.bigBtnSub}>Choose an existing photo</Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={22} color={COLORS.accent} />
              </TouchableOpacity>
            </View>

          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (stage === 'preview') {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.centered}>
          <Image source={{ uri: image }} style={s.previewImage} />
          {errMsg ? <Text style={s.error}>{errMsg}</Text> : null}

          <TouchableOpacity style={s.bigBtn} onPress={identify}>
            <Text style={s.bigBtnTitle}>Identify Animal</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setStage('idle')}>
            <Text style={s.link}>Choose Another</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (stage === 'loading') {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.centered}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text style={s.idleTip}>Analyzing image...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (stage === 'result') {
    return (


      <SafeAreaView style={s.safe}>
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <Text style={s.resultTitle}>{result?.commonName}</Text>
          <Text style={s.resultText}>{result?.description}</Text>

          <TouchableOpacity onPress={() => setStage('idle')}>
            <Text style={s.link}>Identify Another</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scrollContainer: { paddingBottom: 30 },
  idleWrap: {
    paddingHorizontal: 18,
    paddingBottom: 30,
  },
  idleHead: {
    alignItems: 'center',
    marginTop: 20,
  },
  idleTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  idleSubtitle: {
    fontSize: 13,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginTop: 6,
  },
  idleCenter: {
    alignItems: 'center',
    marginVertical: 30,
  },
  idleTip: {
    fontSize: 12,
    color: COLORS.textPrimary,
    marginTop: 10,
  },
  idleBtns: { marginTop: 10 },
  bigBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.accent,
    borderRadius: 14,
    padding: 16,
  },
  bigBtnOutline: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.accent,
    marginTop: 12,
  },
  bigBtnLabels: {
    flex: 1,
    marginHorizontal: 10,
  },
  bigBtnTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0D1117',
  },
  bigBtnSub: {
    fontSize: 11,
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  previewImage: {
    width: 250,
    height: 250,
    borderRadius: 12,
    marginBottom: 20,
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 10,
  },
  resultText: {
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  link: {
    color: COLORS.accent,
    marginTop: 20,
  },
  error: {
    color: 'red',
    marginBottom: 10,
  },
});
