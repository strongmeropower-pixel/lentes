// Fix: Add type definition for process.env.API_KEY to satisfy TypeScript.
// As per guidelines, we must assume this is defined in the execution environment.
declare const process: {
  env: {
    API_KEY: string;
  };
};

import { GoogleGenAI, Modality } from "@google/genai";
import type { GenerateContentResponse } from "@google/genai";

// Fix: Use process.env.API_KEY directly as per the coding guidelines.
// The guidelines state to assume the API_KEY is pre-configured and valid.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Edits an image using a text prompt and another image (e.g., glasses).
 * @param faceImageBase64 The base64 encoded image of the user's face.
 * @param glassesImageBase64 The base64 encoded image of the glasses.
 * @param prompt The text prompt describing the edit.
 * @returns The base64 encoded string of the edited image.
 */
export const editImageWithGlasses = async (faceImageBase64: string, glassesImageBase64: string, prompt: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: faceImageBase64, mimeType: 'image/jpeg' } },
        { inlineData: { data: glassesImageBase64, mimeType: 'image/png' } },
        { text: prompt },
      ],
    },
    config: {
        responseModalities: [Modality.IMAGE],
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return part.inlineData.data;
    }
  }
  throw new Error("No image was generated.");
};


/**
 * Edits an image using only a text prompt.
 */
export const editImageWithText = async (imageBase64: string, prompt: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: imageBase64, mimeType: 'image/jpeg' } },
        { text: prompt },
      ],
    },
    config: {
        responseModalities: [Modality.IMAGE],
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return part.inlineData.data;
    }
  }
  throw new Error("No image was generated.");
}

/**
 * Finds similar glasses online by analyzing a face and using Google Search grounding.
 * @param faceImageBase64 The base64 encoded image of the user's face.
 * @returns An object containing the text response and grounding sources.
 */
export const findSimilarGlasses = async (faceImageBase64: string): Promise<{ text: string; sources: any[] }> => {
  // Step 1: Analyze face to get style description (using Pro for better analysis)
  const analysisResponse: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: {
          parts: [
              { inlineData: { data: faceImageBase64, mimeType: 'image/jpeg' } },
              { text: "Analiza la forma del rostro de esta persona y sugiere 3 estilos de monturas de gafas específicos, modernos y elegantes que le favorezcan. Sé conciso." },
          ]
      }
  });
  const styleSuggestion = analysisResponse.text;

  // Step 2: Use the suggestion to search with grounding
  const searchResponse: GenerateContentResponse = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Basado en la sugerencia "${styleSuggestion}", encuentra algunos modelos de gafas populares disponibles para comprar en línea. Proporciona un resumen.`,
    config: {
      tools: [{googleSearch: {}}],
    },
  });

  const text = searchResponse.text;
  const sources = searchResponse.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  return { text, sources };
};

/**
 * Generates an inspirational image from a text prompt.
 * @param prompt The text prompt for image generation.
 * @returns The base64 encoded string of the generated image.
 */
export const generateInspirationalImage = async (prompt: string): Promise<string> => {
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '1:1',
        },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
        return response.generatedImages[0].image.imageBytes;
    }
    throw new Error("Image generation failed.");
};


/**
 * Gets a fast, low-latency text response for a chatbot.
 * @param prompt The user's prompt.
 * @returns The model's text response.
 */
export const getFastResponse = async (prompt: string): Promise<string> => {
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-flash-lite-latest',
        contents: prompt
    });
    return response.text;
};
