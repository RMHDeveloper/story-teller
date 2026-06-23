export enum Genre {
  Horror = 'Horror',
  Fantasy = 'Fantasy',
  Love = 'Love',
}

export enum Page {
  Initialization = 'initialization',
  Game = 'game',
  Finale = 'finale',
}

export interface StoryMessage {
  sender: 'user' | 'model';
  text: string;
  imageUrl?: string; // Optional image URL for this message
}

export interface FinaleData {
  FullStory: string;
  VisualPrompts: string[];
  ArtStyle: string;
  AudioGuidance: string;
  storyImagesWithPrompts?: { url: string; prompt: string; }[]; // Store generated images with their prompts
}
