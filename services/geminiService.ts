import { Genre, FinaleData } from '../types';
import { AGE_GROUP_TONES } from '../constants';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'openai/gpt-oss-20b:free';

const getAgeGroup = (age: number): string => {
  if (age < 10) return '<10';
  if (age >= 10 && age <= 18) return '10-18';
  return 'adult';
};

const callOpenRouter = async (
  messages: { role: string; content: string }[],
  options: Record<string, unknown> = {},
  retries = 3
): Promise<string> => {
  for (let attempt = 0; attempt < retries; attempt++) {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': window.location.origin,
      },
      body: JSON.stringify({ model: MODEL, messages, ...options }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(JSON.stringify(error));
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content as string | null;

    if (text) return text;

    // Empty response — retry after a short delay
    if (attempt < retries - 1) {
      await new Promise(r => setTimeout(r, 1500));
    }
  }
  throw new Error('No text response received after retries.');
};

export const generateStorySentence = async (
  age: number,
  genre: Genre,
  storyHistory: string[],
  isFinale: boolean,
): Promise<string> => {
  const ageGroup = getAgeGroup(age);
  const tone = AGE_GROUP_TONES[ageGroup];

  let prompt = `You are a creative storytelling AI. Your goal is to generate *exactly one sentence*.`;

  if (isFinale) {
    prompt += ` Based on all the previous sentences, provide a satisfying resolution for the story. This is the grand finale.`;
  } else {
    prompt += ` Continue the story. Do not resolve the plot yet, but keep it moving forward based on the previous sentences.`;
  }

  prompt += `

Age Group: ${ageGroup}
Genre: ${genre}
Tone: ${tone}
Story so far:
${storyHistory.join('\n')}`;

  try {
    const text = await callOpenRouter(
      [{ role: 'user', content: prompt }],
      { max_tokens: 100, temperature: 0.9 }
    );
    const sentences = text.trim().split(/(?<=[.!?])\s+/);
    return sentences[0];
  } catch (error) {
    console.error('Error generating story sentence:', error);
    throw new Error(`Failed to generate story sentence: ${(error as Error).message}`);
  }
};

export const generateFinaleDetails = async (
  age: number,
  genre: Genre,
  fullStory: string[],
): Promise<FinaleData> => {
  const ageGroup = getAgeGroup(age);

  const prompt = `You are an assistant specialized in summarizing stories and creating visual/audio prompts. Based on the complete 7-sentence story provided below, generate a JSON object with the following structure:
{
  "FullStory": "[The complete 7-sentence story text]",
  "VisualPrompts": [
    "Prompt for sentence 1 (max 15 words)",
    "Prompt for sentence 2 (max 15 words)",
    "Prompt for sentence 3 (max 15 words)",
    "Prompt for sentence 4 (max 15 words)",
    "Prompt for sentence 5 (max 15 words)",
    "Prompt for sentence 6 (max 15 words)",
    "Prompt for sentence 7 (max 15 words)"
  ],
  "ArtStyle": "High-quality 2D ${genre} cartoon animation style.",
  "AudioGuidance": "A short note on the voice tone appropriate for this story's genre and age group."
}

Ensure each visual prompt is distinct and directly relates to its sentence. Respond with valid JSON only — no markdown fences.

Genre: ${genre}
Age Group: ${ageGroup}
Complete 7-sentence story:
${fullStory.join(' ')}`;

  try {
    const text = await callOpenRouter(
      [{ role: 'user', content: prompt }],
      { max_tokens: 1000, temperature: 0.7 }
    );

    const jsonStr = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const finaleData: FinaleData = JSON.parse(jsonStr);

    if (!finaleData.VisualPrompts || finaleData.VisualPrompts.length !== 7) {
      const existing = finaleData.VisualPrompts || [];
      finaleData.VisualPrompts = Array(7).fill('').map(
        (_, i) => existing[i] || `Visual prompt for sentence ${i + 1} of a ${genre} story.`
      );
    }

    return finaleData;
  } catch (error) {
    console.error('Error generating finale details:', error);
    throw new Error(`Failed to generate finale details: ${(error as Error).message}`);
  }
};

export const generateImage = async (prompt: string, genre: Genre): Promise<string> => {
  const shortPrompt = prompt.length > 150 ? prompt.slice(0, 150) : prompt;
  const fullPrompt = `${shortPrompt}, ${genre} style, high quality 2D cartoon animation`;
  const encoded = encodeURIComponent(fullPrompt);
  const seed = Math.floor(Math.random() * 1000000);
  // Return URL directly — browser <img> tags load without Origin header (no CORS block)
  return `https://image.pollinations.ai/prompt/${encoded}?width=512&height=512&nologo=true&seed=${seed}`;
};
