import { GoogleGenAI } from '@google/genai';

export interface TtsRequestBody {
  text?: string;
  voiceId?: string;
  speechBubble?: string;
  character?: string;
  mood?: string;
}

export interface TtsResult {
  status: number;
  body:
    | {
        audioBase64: string;
        mimeType: string;
        cached: boolean;
      }
    | {
        error: string;
      };
}

interface StoryPersonaConfig {
  voiceName: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
  style: string;
}

const STORY_PERSONAS: Record<string, StoryPersonaConfig> = {
  'gentle-storyteller': {
    voiceName: 'Kore',
    style:
      "Warm, affectionate children's storybook narrator telling a tale aloud by heart, with gentle pauses, joyful wonder, expressive smiles, soft whispers in quiet moments, and playful character voices.",
  },
  'calm-meadow': {
    voiceName: 'Zephyr',
    style:
      'Extra-soft, soothing, unhurried bedtime storyteller speaking tenderly with comforting pauses, peaceful warmth, gentle wonder, and calm affection.',
  },
  'sweet-lullaby': {
    voiceName: 'Kore',
    style:
      'Light, dreamy fairy-tale storyteller speaking with sparkling curiosity, soft sighs of delight, tender emotion, and delicate musical warmth.',
  },
  'warm-grandpa': {
    voiceName: 'Charon',
    style:
      'Kind, cozy fireside grandfather storyteller speaking slowly and expressively, rich with gentle wisdom, warm chuckles, dramatic curiosity, and loving character voices.',
  },
  'sunny-pip': {
    voiceName: 'Puck',
    style:
      'Playful, cheerful, animated animal-friend storyteller full of bright enthusiasm, happy gasps of surprise, joyful warmth, and lively character expressions.',
  },
};

const CHARACTER_NAMES: Record<string, string> = {
  panda: 'Pip Panda',
  bunny: 'Bella Bunny',
  bear: 'Barnaby Bear',
  elephant: 'Ellie Elephant',
  monkey: 'Milo Monkey',
  squirrel: 'Sammy Squirrel',
  fox: 'Felix Fox',
  duckling: 'Daisy Duckling',
  turtle: 'Toby Turtle',
  hedgehog: 'Hazel Hedgehog',
  lion: 'Leo Lion',
  deer: 'Dina Deer',
  owl: 'Oliver Owl',
  peacock: 'Priya Peacock',
};

function buildExpressiveStoryScript(params: {
  text: string;
  speechBubble?: string;
  character?: string;
  mood?: string;
}): string {
  const cleanText = params.text.trim();
  const bubble = params.speechBubble?.trim();

  if (!bubble) {
    return cleanText;
  }

  const normalizedText = cleanText.toLowerCase().replace(/[^a-z0-9]/g, '');
  const normalizedBubble = bubble.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (normalizedBubble && normalizedText.includes(normalizedBubble)) {
    return cleanText;
  }

  const charName =
    (params.character && CHARACTER_NAMES[params.character]) || 'our little friend';

  switch (params.mood) {
    case 'jumping':
    case 'dancing':
      return `${cleanText} <breath> <laugh> Bursting with happy excitement, ${charName} cheered brightly: "${bubble}"`;
    case 'clapping':
      return `${cleanText} <breath> Clapping joyfully with a big warm smile, ${charName} beamed: "${bubble}"`;
    case 'thinking':
      return `${cleanText} <breath> Looking softly and thoughtfully, ${charName} wondered aloud: "${bubble}"`;
    case 'encouraging':
      return `${cleanText} <breath> With a gentle, comforting hug in their voice, ${charName} spoke kindly: "${bubble}"`;
    default:
      return `${cleanText} <breath> With a warm, friendly smile, ${charName} said: "${bubble}"`;
  }
}

let cachedTtsClient: GoogleGenAI | null = null;
function getTtsClient(): GoogleGenAI {
  if (!cachedTtsClient) {
    cachedTtsClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedTtsClient;
}

const MAX_CACHE_ENTRIES = 120;
const audioCache = new Map<string, string>();

function setCachedAudio(key: string, base64Wav: string) {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey !== undefined) {
      audioCache.delete(oldestKey);
    }
  }
  audioCache.set(key, base64Wav);
}

export async function generateStoryTts(body: TtsRequestBody): Promise<TtsResult> {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return {
        status: 503,
        body: {
          error:
            'Expressive storyteller voice requires GEMINI_API_KEY in environment secrets.',
        },
      };
    }

    const rawText = typeof body.text === 'string' ? body.text.trim() : '';
    if (!rawText) {
      return { status: 400, body: { error: 'Missing text to read aloud.' } };
    }

    if (rawText.length > 1200) {
      return {
        status: 400,
        body: { error: 'Text exceeds maximum length for one scene.' },
      };
    }

    const voiceId =
      typeof body.voiceId === 'string' && body.voiceId in STORY_PERSONAS
        ? body.voiceId
        : 'gentle-storyteller';

    const persona = STORY_PERSONAS[voiceId];
    const scriptText = buildExpressiveStoryScript({
      text: rawText,
      speechBubble:
        typeof body.speechBubble === 'string' ? body.speechBubble : undefined,
      character: typeof body.character === 'string' ? body.character : undefined,
      mood: typeof body.mood === 'string' ? body.mood : undefined,
    });

    const cacheKey = `${voiceId}::${scriptText}`;
    const cached = audioCache.get(cacheKey);
    if (cached) {
      return {
        status: 200,
        body: { audioBase64: cached, mimeType: 'audio/wav', cached: true },
      };
    }

    const ttsAi = getTtsClient();
    const response = await ttsAi.models.generateContent({
      model: 'gemini-3.8-flash-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: scriptText,
              speechMetadata: {
                style: persona.style,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: persona.voiceName },
          },
        },
      },
    });

    const parts = response.candidates?.[0]?.content?.parts || [];
    const audioPart = parts.find((p) => p.inlineData?.data);
    const base64Audio = audioPart?.inlineData?.data;

    if (!base64Audio) {
      return {
        status: 502,
        body: {
          error: 'The storyteller voice did not return audio. Please try again.',
        },
      };
    }

    setCachedAudio(cacheKey, base64Audio);
    return {
      status: 200,
      body: {
        audioBase64: base64Audio,
        mimeType: audioPart?.inlineData?.mimeType || 'audio/wav',
        cached: false,
      },
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to generate storyteller voice.';
    console.error('[TTS Error]', message);
    return { status: 502, body: { error: message } };
  }
}
