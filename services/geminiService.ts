
import { GoogleGenAI, Modality } from "@google/genai";

// IMPORTANT: Do not expose this key publicly. In a real application,
// this should be handled by a backend server. For this demo, we assume
// process.env.API_KEY is configured in the build environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Edits an image using a text prompt with the gemini-2.5-flash-image model.
 * @param base64Image The base64 encoded image data.
 * @param mimeType The MIME type of the image.
 * @param prompt The text prompt describing the edit.
 * @returns A promise that resolves to the base64 string of the edited image.
 */
export const editImageWithPrompt = async (
  base64Image: string,
  mimeType: string,
  prompt: string
): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType } },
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

  throw new Error("No image was generated in the API response.");
};

/**
 * Analyzes an image using a text prompt with the gemini-2.5-flash model.
 * @param base64Image The base64 encoded image data.
 * @param mimeType The MIME type of the image.
 * @param prompt The text prompt for analysis.
 * @returns A promise that resolves to the text analysis from the model.
 */
export const analyzeImageWithPrompt = async (
  base64Image: string,
  mimeType: string,
  prompt: string
): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType } },
        { text: prompt },
      ],
    },
  });
  return response.text;
};
