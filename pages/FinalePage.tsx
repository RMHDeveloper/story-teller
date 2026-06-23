import React, { useState } from 'react';
import Button from '../components/Button';
import { Page, FinaleData } from '../types';

interface FinalePageProps {
  finaleData: FinaleData | null;
  setCurrentPage: (page: Page) => void;
  resetGame: () => void;
}

const StoryImageCard: React.FC<{ url: string; prompt: string; index: number }> = ({ url, prompt, index }) => {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  return (
    <div className="bg-gray-50 rounded-lg shadow-md overflow-hidden border border-gray-200">
      <div className="relative w-full h-48 bg-gray-100">
        {status !== 'error' && url && (
          <img
            src={url}
            alt={prompt || `Story image ${index + 1}`}
            className={`w-full h-48 object-cover transition-opacity duration-300 ${status === 'loaded' ? 'opacity-100' : 'opacity-0'}`}
            onLoad={() => setStatus('loaded')}
            onError={() => setStatus('error')}
          />
        )}
        {status === 'loading' && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-purple-300 border-t-purple-600 rounded-full animate-spin" />
          </div>
        )}
        {status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 gap-2">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-xs">Image unavailable</span>
          </div>
        )}
      </div>
      <p className="p-3 text-sm text-gray-600">
        <span className="font-semibold">Prompt:</span> {prompt}
      </p>
    </div>
  );
};

const FinalePage: React.FC<FinalePageProps> = ({ finaleData, setCurrentPage, resetGame }) => {
  const handleRestart = () => {
    resetGame();
    setCurrentPage(Page.Initialization);
  };

  if (!finaleData) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-purple-500 to-pink-600 p-4">
        <div className="bg-white p-8 rounded-xl shadow-2xl text-center" role="alert">
          <h2 className="text-2xl font-bold text-red-500 mb-4">Error</h2>
          <p className="text-gray-700 mb-6">No finale data available. Please restart the story.</p>
          <Button onClick={handleRestart}>Start New Story</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 to-pink-600 p-4 sm:p-6 md:p-8 flex flex-col items-center justify-center">
      <div className="bg-white p-6 sm:p-8 md:p-10 rounded-xl shadow-2xl w-full max-w-4xl text-gray-800" role="main">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-center text-purple-800 mb-8">
          The Grand Finale!
        </h1>

        <section className="mb-8" aria-labelledby="full-story-heading">
          <h2 id="full-story-heading" className="text-2xl font-bold text-gray-700 mb-4 border-b pb-2">Full Story</h2>
          <p className="text-lg leading-relaxed text-gray-700 bg-gray-50 p-4 rounded-lg shadow-inner" aria-live="polite">
            {finaleData.FullStory}
          </p>
        </section>

        <section className="mb-8" aria-labelledby="visual-prompts-heading">
          <h2 id="visual-prompts-heading" className="text-2xl font-bold text-gray-700 mb-4 border-b pb-2">Visual Prompts</h2>
          <ul className="list-disc list-inside text-gray-700 space-y-2" aria-label="List of visual prompts for each story sentence">
            {finaleData.VisualPrompts.map((prompt, index) => (
              <li key={index} className="bg-blue-50 p-3 rounded-md shadow-sm text-base">
                <span className="font-semibold text-blue-800">Sentence {index + 1}:</span> {prompt}
              </li>
            ))}
          </ul>
        </section>

        <section className="mb-8" aria-labelledby="art-style-heading">
          <h2 id="art-style-heading" className="text-2xl font-bold text-gray-700 mb-4 border-b pb-2">Art Style</h2>
          <p className="text-lg bg-green-50 p-3 rounded-md shadow-sm text-green-800" aria-live="polite">
            {finaleData.ArtStyle}
          </p>
        </section>

        <section className="mb-10" aria-labelledby="audio-guidance-heading">
          <h2 id="audio-guidance-heading" className="text-2xl font-bold text-gray-700 mb-4 border-b pb-2">Audio Guidance</h2>
          <p className="text-lg bg-yellow-50 p-3 rounded-md shadow-sm text-yellow-800" aria-live="polite">
            {finaleData.AudioGuidance}
          </p>
        </section>

        {finaleData.storyImagesWithPrompts && finaleData.storyImagesWithPrompts.length > 0 && (
          <section className="mb-10" aria-labelledby="story-images-heading">
            <h2 id="story-images-heading" className="text-2xl font-bold text-gray-700 mb-4 border-b pb-2">Story Images</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-label="Gallery of generated images for the story">
              {finaleData.storyImagesWithPrompts.map((item, index) => (
                <StoryImageCard key={index} url={item.url} prompt={item.prompt} index={index} />
              ))}
            </div>
          </section>
        )}

        <div className="text-center mt-8">
          <Button onClick={handleRestart} fullWidth size="lg" variant="primary">
            Start A New Story
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FinalePage;