import { Platform } from "react-native";
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";

const API_KEY = "AIzaSyDvyWu6SYc0fkJbTDnSOFeFtspB7x8Mtc0"; // Replace with your actual API key
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

export async function uriToBase64(uri) {
  if (!uri) throw new Error("No URI provided");

  // Debug: Check the URI being passed in
  // alert("Converting URI to Base64... Please wait...");

  if (Platform.OS === "web") {
    const response = await fetch(uri);
    const blob = await response.blob();
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result.split(",")[1]);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } else {
    try {
      const base64Data = await FileSystem.readAsStringAsync(uri, { encoding: "base64" });
      // alert("Base64 Conversion Success: Base64 data retrieved.");
      return base64Data;
    } catch (err) {
      // alert("Error converting URI to Base64: " + err.message);
      throw err;
    }
  }
}

export async function identifyAnimal(imageBase64, mimeType = "image/jpeg") {
  if (!imageBase64) throw new Error("No image data provided");

  // Debug: Check the base64 size
  // alert("Image Base64 size: " + imageBase64.length + " characters");

  if (imageBase64.length > 40000) {
    alert("Error: Image too large. Please use a lower quality image.");
    throw new Error("Image too large. Use a lower quality image.");
  }

  const prompt = `
You are an expert zoologist.
Identify the animal in the image.

Reply ONLY with raw JSON:
If not clear, return:
{"error":"No animal detected","confidence":"low"}
`;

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
          {
            text: prompt,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 1024,
    },
  };

  try {
    // Log the request body for debugging
    // alert("Request body: " + JSON.stringify(body, null, 2));

    // Send the request to Gemini API
    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    // Log the response status and check for CORS or issues
    alert("Response status: " + response.status);
    alert("Response Content-Type: " + response.headers.get('Content-Type')); // Check if Content-Type is JSON

    // Log headers directly to see if any useful data is exposed
    const responseHeaders = response.headers;
    alert("Response headers: " + JSON.stringify(responseHeaders)); // This might show some data or just an empty object

    if (!response.ok) {
      const errorData = await response.json();
      alert("Error from Gemini API: " + (errorData?.error?.message || "Gemini API error"));
      throw new Error(errorData?.error?.message || "Gemini API error");
    }

    // Parse the response
    const rawData = await response.text();
    alert("Raw response text from Gemini API: " + rawData); // Show raw response

    // If the response is empty, show an alert
    if (!rawData || rawData.trim() === "") {
      alert("No data in response: The response body is empty.");
      throw new Error("The response body is empty.");
    }

    // Attempt to parse the response as JSON
    let data;
    try {
      data = JSON.parse(rawData);
      alert("Parsed JSON data: " + JSON.stringify(data, null, 2)); // Show parsed JSON
    } catch (e) {
      alert("Error parsing Gemini response: Failed to parse JSON.");
      throw new Error("Failed to parse response JSON.");
    }

    // Extract the text field based on the Gemini response structure
    const text = data?.candidates?.[0]?.content?.parts?.find((p) => p.text)?.text ||
                 data?.candidates?.[0]?.content?.parts?.[1]?.text ||
                 data?.candidates?.[0]?.content?.[0]?.text;

    if (!text) {
      alert("Empty or invalid response from Gemini API: No text found.");
      throw new Error("Empty or invalid response from Gemini API");
    }

    const clean = text
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();

    try {
      return JSON.parse(clean);
    } catch (e) {
      alert("Failed to parse Gemini JSON response: Error parsing cleaned data.");
      const err = new Error("Failed to parse Gemini JSON response");
      err.raw = clean;
      throw err;
    }
  } catch (error) {
    // Log and throw the error for better visibility
    alert("Error identifying animal: " + error.message);
    throw error;
  }
}
