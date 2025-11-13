import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import type { ChatMode, UserLocation, Source } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const parseGroundingChunks = (response: GenerateContentResponse): Source[] => {
    try {
        const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (!chunks) return [];

        return chunks.map(chunk => {
            if (chunk.web) {
                return { uri: chunk.web.uri, title: chunk.web.title || 'Untitled Web Source' };
            }
            if (chunk.maps) {
                return { uri: chunk.maps.uri, title: chunk.maps.title || 'Untitled Map Source' };
            }
            return null;
        }).filter((source): source is Source => source !== null);
    } catch (error) {
        console.error("Error parsing grounding chunks:", error);
        return [];
    }
};


export const generateResponse = async (
    prompt: string,
    mode: ChatMode,
    location: UserLocation | null
): Promise<{ text: string; sources: Source[] }> => {

    const modelConfig: any = {
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {}
    };

    if (mode === 'search') {
        modelConfig.config.tools = [{ googleSearch: {} }];
    } else if (mode === 'maps') {
        if (!location) {
            throw new Error("Location is required for Maps mode.");
        }
        modelConfig.config.tools = [{ googleMaps: {} }];
        modelConfig.config.toolConfig = {
            retrievalConfig: {
                latLng: {
                    latitude: location.lat,
                    longitude: location.lng
                }
            }
        };
    }

    try {
        const response = await ai.models.generateContent(modelConfig);
        const text = response.text;
        const sources = parseGroundingChunks(response);

        return { text, sources };
    } catch (error) {
        console.error("Error generating response from Gemini API:", error);
        throw new Error("Failed to get a response from the AI. Please try again.");
    }
};
