import { Genre } from './types';

export const AGE_GROUP_TONES: Record<string, string> = {
  '<10': 'Simple, friendly, whimsical.',
  '10-18': 'Exciting, dramatic, vivid.',
  'adult': 'Sophisticated, nuanced.',
};

export const STORY_TURNS_MODEL = [1, 3, 5];
export const STORY_TURNS_USER = [2, 4, 6];
export const STORY_TURN_FINALE = 7;

export const GENRE_OPTIONS: { value: Genre; label: string }[] = [
  { value: Genre.Horror, label: 'Horror' },
  { value: Genre.Fantasy, label: 'Fantasy' },
  { value: Genre.Love, label: 'Love' },
];

export const INITIAL_AGE = 18; // Default age for initialization
export const MAX_STORY_LENGTH = 7;
