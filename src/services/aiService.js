import * as FileSystem from 'expo-file-system';
import { GoogleGenerativeAI } from '@google/generative-ai';

// ⚠️ Replace with your actual Gemini API key
// In production, proxy this through your own backend
const API_KEY = 'AIzaSyDvyWu6SYc0fkJbTDnSOFeFtspB7x8Mtc0';

const genAI = new GoogleGenerativeAI(API_KEY);

/**
 * Converts a local file URI to a base64 string
 */
export async function fileUriToBase64(uri) {
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return base64;
}

/**
 * Identify an animal from an image using Gemini Vision
 * @param {string} imageBase64 - Base64 encoded image
 * @param {string} mediaType - Image MIME type (e.g. 'image/jpeg')
 */
export async function identifyAnimal(imageBase64, mediaType = 'image/jpeg') {
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = `You are an expert zoologist and wildlife biologist. Analyze this image and identify the animal species shown.

Respond ONLY with a valid JSON object (no markdown, no explanation) using this exact structure:
{
  "commonName": "Common name of the species",
  "scientificName": "Genus species (Latin binomial)",
  "category": "One of: mammal, bird, reptile, amphibian, fish, insect, marine, other",
  "conservationStatus": "One of: LC, NT, VU, EN, CR, EW, EX, DD",
  "habitat": "Primary habitat description",
  "diet": "Dietary description",
  "geographicRange": "Where this species is found",
  "averageLifespan": "e.g. '12-15 years'",
  "averageWeight": "e.g. '70-80 kg'",
  "averageLength": "e.g. '2.5 m'",
  "description": "2-3 sentence description",
  "funFact": "One interesting fun fact",
  "behaviorTraits": ["trait1", "trait2", "trait3"],
  "confidence": "high, medium, or low",
  "identificationNotes": "Visual features used to identify it"
}

If no animal is visible, return: {"error": "No animal detected", "confidence": "low"}`;

  try {
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: mediaType,
          data: imageBase64,
        },
      },
    ]);

    const text = result.response.text();
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsed = JSON.parse(cleaned);

    if (parsed.error) throw new Error(parsed.error);
    return parsed;
  } catch (err) {
    console.error('Gemini identification error:', err);
    throw err;
  }
}

/**
 * Get additional enrichment info about a species by name
 */
export async function enrichSpeciesInfo(commonName, scientificName) {
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = `Provide detailed information about: ${commonName} (${scientificName}).

Respond ONLY with valid JSON:
{
  "description": "3-4 sentence description",
  "funFacts": ["fact1", "fact2", "fact3"],
  "threats": ["threat1", "threat2"],
  "conservationEfforts": "Brief description",
  "interestingBehaviors": "Unique behavioral traits",
  "reproductionInfo": "Mating and reproduction details",
  "socialStructure": "Social behavior description"
}`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch (err) {
    console.error('Gemini enrichment error:', err);
    return null;
  }
}