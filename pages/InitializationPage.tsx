import React, { useState } from 'react';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import { generateStorySentence, generateImage } from '../services/geminiService';
import { Genre, Page, StoryMessage } from '../types';
import { GENRE_OPTIONS, INITIAL_AGE } from '../constants';

interface InitializationPageProps {
  setAge: (age: number) => void;
  setGenre: (genre: Genre) => void;
  setStoryHistory: (history: StoryMessage[]) => void;
  setCurrentPage: (page: Page) => void;
}

const InitializationPage: React.FC<InitializationPageProps> = ({
  setAge,
  setGenre,
  setStoryHistory,
  setCurrentPage,
}) => {
  const [localAge, setLocalAge] = useState<number>(INITIAL_AGE);
  const [localGenre, setLocalGenre] = useState<Genre>(Genre.Fantasy);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartStory = async () => {
    setError(null);
    setLoading(true);
    try {
      // 1. Generate the first story sentence
      const firstSentence = await generateStorySentence(localAge, localGenre, [], false);
      let imageUrl: string | undefined;
      let imageError: string | undefined;

      // 2. Generate an image for the first sentence
      try {
        imageUrl = await generateImage(firstSentence, localGenre);
      } catch (imgErr) {
        imageError = `Failed to generate initial image: ${(imgErr as Error).message}`;
        console.error(imageError);
        // Do not block the story from starting if image generation fails, just log it.
      }

      setAge(localAge);
      setGenre(localGenre);
      setStoryHistory([{ sender: 'model', text: firstSentence, imageUrl }]);
      setCurrentPage(Page.Game);

      if (imageError) {
        // Optionally, display imageError on the game page or as a toast
        // For now, it will just log to console.
      }
    } catch (err) {
      setError('Failed to start the story. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-500 to-indigo-600 p-4 sm:p-6 md:p-8">
      <div className="bg-white p-6 sm:p-8 rounded-xl shadow-2xl w-full max-w-md text-center" aria-live="polite">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-800 mb-6">
          Start Your Story!
        </h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        <div className="mb-6 text-left">
          <label htmlFor="age" className="block text-gray-700 text-lg font-medium mb-2">
            Your Age:
          </label>
          <input
            type="number"
            id="age"
            min="1"
            value={localAge}
            onChange={(e) => setLocalAge(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out"
            disabled={loading}
            aria-label="Enter your age"
          />
        </div>

        <div className="mb-8 text-left">
          <label htmlFor="genre" className="block text-gray-700 text-lg font-medium mb-2">
            Choose a Genre:
          </label>
          <select
            id="genre"
            value={localGenre}
            onChange={(e) => setLocalGenre(e.target.value as Genre)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-lg focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white pr-8 transition duration-150 ease-in-out"
            disabled={loading}
            aria-label="Select a story genre"
          >
            {GENRE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <Button onClick={handleStartStory} disabled={loading} fullWidth size="lg">
          {loading ? <LoadingSpinner /> : 'Begin Adventure'}
        </Button>
      </div>
    </div>
  );
};

export default InitializationPage;