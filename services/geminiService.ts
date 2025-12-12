import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface GeminiPerfumeAnalysis {
  name: string;
  description: string;
  notes: string[];
  suggestedPrice: number;
}

export const analyzePerfumeImage = async (base64Image: string): Promise<GeminiPerfumeAnalysis> => {
  // Remove header if present (e.g., "data:image/jpeg;base64,")
  const cleanBase64 = base64Image.split(',')[1] || base64Image;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64
            }
          },
          {
            text: "Analiza esta imagen de perfume. Crea un nombre atractivo y elegante (si no se ve claro en la etiqueta), una descripción comercial romántica y persuasiva para venderlo, detecta 3 posibles notas olfativas basándote en el color y forma de la botella, y sugiere un precio en pesos."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "Un nombre elegante para el perfume" },
            description: { type: Type.STRING, description: "Una descripción corta y persuasiva (max 200 caracteres)" },
            notes: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "3 notas olfativas principales"
            },
            suggestedPrice: { type: Type.NUMBER, description: "Precio sugerido numérico" }
          },
          required: ["name", "description", "notes", "suggestedPrice"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as GeminiPerfumeAnalysis;
    }
    throw new Error("No se pudo analizar la imagen.");
  } catch (error) {
    console.error("Gemini Error:", error);
    throw error;
  }
};
