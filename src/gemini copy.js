import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system'; // use stable expo-file-system import
import * as ImagePicker from 'expo-image-picker';


// 🔐 Gemini API key (use env variable)
const API_KEY = "AIzaSyDvyWu6SYc0fkJbTDnSOFeFtspB7x8Mtc0";
// const GEMINI_URL =`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/text-bison-001:generateText?key=${API_KEY}`;

/**
 * Convert image URI to base64 string
 */


export async function uriToBase64(uri) {
  if (!uri) throw new Error('No URI provided');

  if (Platform.OS === 'web') {
    // Web: fetch image and convert to base64 manually
    const response = await fetch(uri);
    const blob = await response.blob();

    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result.split(',')[1]); // remove prefix like "data:image/jpeg;base64,"
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

  } else {
    // Native platforms: use expo-file-system
    const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
    return base64;
  }
}


/**
 * Identify an animal from a base64 image
 */
export async function identifyAnimal(imageBase64, mimeType = 'image/jpeg') {
  if (!imageBase64) throw new Error('No image data provided');

  const prompt = `You are an expert zoologist. Look at this image and identify the animal.

Reply ONLY with raw JSON — no markdown, no code fences, no explanation.

If you cannot clearly see an animal, return exactly:
{"error": "No animal detected", "confidence": "low"}`;

  const body = {
    contents: [
      {
        parts: [
          {
            inline_data: {
              mime_type: mimeType,
              data: imageBase64,
            },
          },
          { text: prompt },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 1024,
    },
  };

  const response = await fetch(GEMINI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err?.error?.message || 'Gemini API error');
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty response from Gemini');

  // Remove accidental markdown
  const clean = text.replace(/^```json\s*/i, '')
                    .replace(/^```\s*/i, '')
                    .replace(/```\s*$/i, '')
                    .trim();

  try {
    return JSON.parse(clean);
  } catch (e) {
    const err = new Error('Failed to parse Gemini JSON response');
    err.raw = clean;
    throw err;
  }
}

/**
 * Example: Using expo-camera (Mobile + Web safe)
 */
export async function scanAnimalFromCamera(cameraRef) {
  try {
    const photo = await cameraRef.current.takePictureAsync({
      base64: true,
      quality: 0.7,
    });

    if (!photo || !photo.base64) throw new Error('Camera did not return image base64');
    return await identifyAnimal(photo.base64);
  } catch (err) {
    throw new Error(`Camera scan failed: ${err.message}`);
  }
}

/**
 * Example: Using expo-image-picker (Web + Mobile)
 */
export async function scanAnimalFromGallery() {
  try {
    const result = await ImagePicker.launchImageLibraryAsync({
      base64: true,
      quality: 0.3,  // Lower quality, smaller image size
      allowsEditing: true,
      aspect: [4,3],
    });

    if (!result || result.canceled) throw new Error('No image selected');
    const base64 = result.assets?.[0]?.base64;
    if (!base64) throw new Error('Selected image did not return base64 data');
    return await identifyAnimal(base64);
  } catch (err) {
    throw new Error(`Gallery scan failed: ${err.message}`);
  }
}
