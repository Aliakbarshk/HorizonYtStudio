import { GoogleGenAI, Type, Modality } from "@google/genai";

/**
 * Priority: 1. User-provided key from LocalStorage 2. Environment key
 */
const getAiClient = () => {
  const userKey = localStorage.getItem('horizon_user_api_key');
  const apiKey = userKey || process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key missing. Please configure it in Settings.");
  }
  return new GoogleGenAI({ apiKey: apiKey });
};

export const getClient = getAiClient;

export const encode = (bytes: Uint8Array) => {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

export const decode = (base64: string) => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

export const decodeAudioData = async (
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> => {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
};

export const audioBufferToWav = (buffer: AudioBuffer): Blob => {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const format = 1; // PCM
  const bitDepth = 16;
  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;

  const bufferLength = buffer.length;
  const dataSize = bufferLength * blockAlign;
  const headerSize = 44;
  const totalSize = headerSize + dataSize;
  const arrayBuffer = new ArrayBuffer(totalSize);
  const view = new DataView(arrayBuffer);

  const writeString = (offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, format, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < bufferLength; i++) {
    for (let channel = 0; channel < numChannels; channel++) {
      let sample = buffer.getChannelData(channel)[i];
      sample = Math.max(-1, Math.min(1, sample));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
};

const safeParse = (text: string, fallback: any = {}) => {
  try {
    let clean = text.trim();
    if (clean.startsWith('```json')) {
      clean = clean.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (clean.startsWith('```')) {
      clean = clean.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }
    return JSON.parse(clean);
  } catch (e) {
    return fallback;
  }
};

export const generateMaxPowerPackage = async (input: string): Promise<any> => {
  const ai = getAiClient();
  // Using Flash for much faster initial generation of the blueprint
  const prompt = `Act as the Supreme Intelligence for Content Dominance. Idea: "${input}". 
  Generate a COMPLETE VIRAL BLUEPRINT. 
  1. 3 Master Titles with virality scores.
  2. A high-conversion SEO description.
  3. Key keyword strategy.
  4. A detailed 16:9 Thumbnail Visual Concept.
  5. A 10s retention hook script.
  6. Viral probability percentage.
  Return as JSON ONLY.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          titles: { 
            type: Type.ARRAY, 
            items: { 
              type: Type.OBJECT, 
              properties: { 
                text: { type: Type.STRING }, 
                score: { type: Type.NUMBER },
                reason: { type: Type.STRING }
              } 
            } 
          },
          description: { type: Type.STRING },
          keywordStrategy: { 
            type: Type.ARRAY, 
            items: { 
              type: Type.OBJECT, 
              properties: { 
                word: { type: Type.STRING }, 
                impact: { type: Type.STRING } 
              } 
            } 
          },
          hookScript: { type: Type.STRING },
          thumbnailPrompt: { type: Type.STRING },
          viralProbability: { type: Type.NUMBER },
          engagementTriggers: {
            type: Type.OBJECT,
            properties: {
              pinnedComment: { type: Type.STRING },
              communityPoll: { type: Type.STRING }
            }
          }
        },
        required: ["titles", "description", "keywordStrategy", "hookScript", "thumbnailPrompt", "viralProbability", "engagementTriggers"]
      }
    }
  });
  return safeParse(response.text, {});
};

export const fetchTopicResearch = async (topic: string): Promise<any> => {
  const ai = getAiClient();
  const prompt = `Research the topic: "${topic}". Fetch the latest information, breaking news, facts, and related trending sub-topics. Organize the data for a content creator. Return JSON.`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          mainInformation: { type: Type.STRING },
          latestNews: { type: Type.ARRAY, items: { type: Type.STRING } },
          keyFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
          relatedTrendingTopics: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["mainInformation", "latestNews", "keyFacts", "relatedTrendingTopics"]
      }
    }
  });
  return safeParse(response.text, {});
};

export const generateThumbnailFromPrompt = async (prompt: string): Promise<string> => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: { parts: [{ text: `Professional 16:9 Thumbnail. High CTR style, vibrant colors. Scene: ${prompt}` }] },
    config: { imageConfig: { aspectRatio: "16:9" } }
  });
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
  }
  throw new Error("Generation failed.");
};

export const editThumbnail = async (base64: string, mime: string, instruction: string): Promise<string> => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: {
      parts: [
        { inlineData: { data: base64, mimeType: mime } },
        { text: `Modify this 16:9 thumbnail based on this instruction: ${instruction}. Maintain the same high quality style.` }
      ]
    },
    config: { imageConfig: { aspectRatio: "16:9" } }
  });
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
  }
  throw new Error("Editing failed.");
};

export const generateScriptFromTitle = async (title: string, voiceoverMode: boolean): Promise<string> => {
  const ai = getAiClient();
  const prompt = `Create a high-retention script for: "${title}". ${voiceoverMode ? "Optimize for VOICEOVER." : "Standard script."} Return only the script text.`;
  const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
  return response.text || "";
};

export const enhanceScript = async (rawScript: string): Promise<string> => {
  const ai = getAiClient();
  const prompt = `Rewrite this script to be 10x more viral. SCRIPT: "${rawScript}". Output only script.`;
  const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
  return response.text || "";
};

export const textToSpeech = async (text: string, voiceName: string = 'Kore'): Promise<AudioBuffer> => {
  const ai = getAiClient();
  const model = "gemini-2.5-flash-preview-tts";
  const response = await ai.models.generateContent({
    model,
    contents: [{ parts: [{ text: `Read this script with energy and clarity: ${text.slice(0, 1000)}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
    },
  });
  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("TTS failed");
  const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  return await decodeAudioData(decode(base64Audio), audioCtx, 24000, 1);
};

export const generateViralTitles = async (input: string): Promise<any[]> => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `5 viral titles for: "${input}". Return JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            score: { type: Type.NUMBER },
            reasoning: { type: Type.STRING },
          },
          required: ["title", "score", "reasoning"],
        },
      },
    },
  });
  return safeParse(response.text, []);
};

export const optimizeSeoAndDescription = async (title: string, desc: string, mode: string): Promise<any> => {
  const ai = getAiClient();
  const prompt = `Optimize SEO for title: "${title}". Mode: ${mode}. Return JSON.`;
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: { responseMimeType: "application/json" }
  });
  return safeParse(response.text, {});
};

export const generateShortsLabData = async (idea: string): Promise<any> => {
  const ai = getAiClient();
  const prompt = `Shorts Specialist. Idea: "${idea}". Generate titles with #Shorts and viral tags. Return JSON.`;
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: { 
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          titleDividers: { type: Type.ARRAY, items: { type: Type.STRING } },
          retentionHooks: { type: Type.ARRAY, items: { type: Type.STRING } },
          techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
          hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
          suggestedTags: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["titleDividers", "retentionHooks", "techStack", "hashtags", "suggestedTags"]
      }
    }
  });
  return safeParse(response.text, {});
};

export const generateAdvancedTags = async (topic: string): Promise<string[]> => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate 20 viral tags for: "${topic}". Return JSON string array.`,
    config: { responseMimeType: "application/json" }
  });
  return safeParse(response.text, []);
};

export const generateThumbnailPromptFromTitle = async (title: string): Promise<string> => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Visual concept for: "${title}". Return text only.`,
  });
  return response.text || "";
};

export const generateThumbnail = async (prompt: string, base64: any, mime: any, mode: any, charMode: any, mandatory: any, charRef: any, charRefMime: any, textOverlay: any, style: any, lighting: any): Promise<string> => {
  const ai = getAiClient();
  const parts: any[] = [];
  if (base64) parts.push({ inlineData: { data: base64, mimeType: mime } });
  parts.push({ text: `16:9 Thumbnail. Scene: ${prompt}. Style: ${style}. Lighting: ${lighting}. Text: ${textOverlay}. Mode: ${mode}.` });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: { parts },
    config: { imageConfig: { aspectRatio: "16:9" } }
  });
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
  }
  throw new Error("No image generated.");
};

export const researchViralTrends = async (niche: string): Promise<any> => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Research trends for: "${niche}". Return JSON with trends array and analysis.`,
    config: { tools: [{ googleSearch: {} }], responseMimeType: "application/json" }
  });
  return safeParse(response.text, {});
};

export const analyzeViralVideo = async (url: string, title: string, desc: string): Promise<any> => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze viral forensics of video: ${title || url}. Return JSON.`,
    config: { responseMimeType: "application/json" }
  });
  return safeParse(response.text, {});
};

export const generateViralPackage = async (idea: string): Promise<any> => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Viral package for: "${idea}". Return JSON.`,
    config: { responseMimeType: "application/json" }
  });
  return safeParse(response.text, {});
};

export const createCreativeChat = (history: string) => {
  const ai = getAiClient();
  return ai.chats.create({
    model: "gemini-3-flash-preview",
    config: { systemInstruction: "Ultimate Studio Assistant. History:\n" + history }
  });
};

export const transcribeAndEnhance = async (base64Audio: string, mimeType: string): Promise<string> => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { mimeType, data: base64Audio } },
        { text: "Transcribe this audio and rewrite it into a viral script. Output only the final script." }
      ]
    }
  });
  return response.text || "";
};

export const generateGodModePackage = async (input: string): Promise<any> => {
  const ai = getAiClient();
  const prompt = `Supreme Strategist Blueprint for: "${input}". Return JSON ONLY.`;
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: { responseMimeType: "application/json" }
  });
  return safeParse(response.text, {});
};

export const fetchViralBenchmarks = async (topic: string): Promise<any[]> => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Find viral video hooks for "${topic}". JSON array.`,
    config: { tools: [{ googleSearch: {} }], responseMimeType: "application/json" }
  });
  return safeParse(response.text, []);
};