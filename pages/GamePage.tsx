import React, { useState, useEffect, useRef, useCallback } from 'react';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import ChatMessage from '../components/ChatMessage';
import { generateStorySentence, generateFinaleDetails, generateImage } from '../services/geminiService';
import { Genre, Page, StoryMessage, FinaleData } from '../types';
import {
  STORY_TURNS_MODEL,
  STORY_TURNS_USER,
  STORY_TURN_FINALE,
  MAX_STORY_LENGTH,
} from '../constants';

interface GamePageProps {
  age: number | null;
  genre: Genre | null;
  storyHistory: StoryMessage[];
  setStoryHistory: (history: StoryMessage[]) => void;
  setCurrentPage: (page: Page) => void;
  setFinaleData: (data: FinaleData) => void;
}

const GamePage: React.FC<GamePageProps> = ({
  age,
  genre,
  storyHistory,
  setStoryHistory,
  setCurrentPage,
  setFinaleData,
}) => {
  const [userSentence, setUserSentence] = useState<string>('');
  const [loadingStory, setLoadingStory] = useState<boolean>(false); // For story generation
  const [loadingImage, setLoadingImage] = useState<boolean>(false); // For image generation
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentTurn = storyHistory.length + 1;
  const isUsersTurn = STORY_TURNS_USER.includes(currentTurn);
  const isModelsTurn = STORY_TURNS_MODEL.includes(currentTurn);
  const isFinaleTurn = currentTurn === STORY_TURN_FINALE;
  const gameEnded = currentTurn > MAX_STORY_LENGTH;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [storyHistory]);

  const generateAndAddImage = useCallback(async (sentence: string, currentGenre: Genre, currentAge: number): Promise<string | undefined> => {
    setLoadingImage(true);
    try {
      const imageUrl = await generateImage(sentence, currentGenre);
      return imageUrl;
    } catch (imgErr) {
      console.error(`Error generating image for sentence: "${sentence}"`, imgErr);
      setError(`Failed to generate image for a sentence: ${(imgErr as Error).message}`);
      return undefined; // Return undefined if image generation fails
    } finally {
      setLoadingImage(false);
    }
  }, []);

  const handleModelTurn = useCallback(async () => {
    if (!age || !genre) {
      setError('Story parameters are missing. Please restart.');
      return;
    }
    setError(null);
    setLoadingStory(true);
    try {
      const modelSentence = await generateStorySentence(
        age,
        genre,
        storyHistory.map((m) => m.text),
        isFinaleTurn,
      );

      let imageUrl: string | undefined;
      // Generate image for AI sentence
      if (!gameEnded) { // Only generate image if the game is not strictly over yet
        imageUrl = await generateAndAddImage(modelSentence, genre, age);
      }

      const updatedStoryHistory = [...storyHistory, { sender: 'model', text: modelSentence, imageUrl }];
      setStoryHistory(updatedStoryHistory);

      if (isFinaleTurn) {
        // After finale sentence, generate full finale data
        const fullStoryText = updatedStoryHistory.map(m => m.text);
        const finaleOutput = await generateFinaleDetails(age, genre, fullStoryText);

        // Map generated images to visual prompts
        const storyImagesWithPrompts = updatedStoryHistory.map((msg, index) => ({
          url: msg.imageUrl || '', // Provide a fallback for missing images
          prompt: finaleOutput.VisualPrompts[index] || `Image for sentence ${index + 1}`
        }));

        setFinaleData({ ...finaleOutput, storyImagesWithPrompts });
        setCurrentPage(Page.Finale);
      }
    } catch (err) {
      setError('Failed to generate story sentence. Please try again.');
      console.error(err);
    } finally {
      setLoadingStory(false);
    }
  }, [age, genre, storyHistory, isFinaleTurn, gameEnded, setStoryHistory, generateAndAddImage, setFinaleData, setCurrentPage]);

  useEffect(() => {
    if ((isModelsTurn || isFinaleTurn) && !loadingStory && !loadingImage && !gameEnded) {
      // Small delay to make it feel like the model is thinking
      const timer = setTimeout(() => {
        handleModelTurn();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [currentTurn, isModelsTurn, isFinaleTurn, loadingStory, loadingImage, gameEnded, handleModelTurn]);

  const handleUserSubmit = async () => {
    if (!userSentence.trim()) {
      setError('Please enter a sentence.');
      return;
    }
    if (!age || !genre) {
      setError('Story parameters are missing. Please restart.');
      return;
    }
    setError(null);
    setLoadingStory(true);

    const currentUserSentence = userSentence.trim();
    setUserSentence(''); // Clear input immediately
    
    let imageUrl: string | undefined;
    // Generate image for user's sentence
    imageUrl = await generateAndAddImage(currentUserSentence, genre, age);

    const newStoryHistory = [...storyHistory, { sender: 'user', text: currentUserSentence, imageUrl }];
    setStoryHistory(newStoryHistory);
    setLoadingStory(false);
  };

  if (!age || !genre) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-500 to-indigo-600 p-4">
        <div className="bg-white p-8 rounded-xl shadow-2xl text-center" role="alert">
          <h2 className="text-2xl font-bold text-red-500 mb-4">Error</h2>
          <p className="text-gray-700 mb-6">
            Story parameters are missing. Please return to the initialization page.
          </p>
          <Button onClick={() => setCurrentPage(Page.Initialization)}>Go to Start</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-4 text-center shadow-lg" role="banner">
        <h1 className="text-2xl sm:text-3xl font-bold">The 7-Sentence Game</h1>
        <p className="text-sm sm:text-base opacity-90 mt-1" aria-live="polite">Turn {currentTurn} of {MAX_STORY_LENGTH} - {isUsersTurn ? 'Your Turn' : 'AI Turn'}</p>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 scrollbar-hide" role="log" aria-live="polite">
        {storyHistory.map((message, index) => (
          <ChatMessage key={index} message={message} />
        ))}
        {(loadingStory && (isModelsTurn || isFinaleTurn)) || (loadingImage && (isModelsTurn || isUsersTurn || isFinaleTurn)) ? (
          <div className={`flex justify-start mb-4`}>
            <div className="max-w-[70%] p-3 rounded-lg shadow-md bg-gray-100 rounded-bl-none">
              <LoadingSpinner />
              <p className="text-xs text-gray-500 mt-1">
                {loadingImage ? 'Generating image...' : 'AI is thinking...'}
              </p>
            </div>
          </div>
        ) : null}
        <div ref={messagesEndRef} aria-hidden="true" />
      </div>

      {/* Input Area */}
      <div className="sticky bottom-0 bg-white p-4 sm:p-6 border-t border-gray-200 shadow-xl" role="form">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4 text-sm" role="alert">
            <span className="block sm:inline">{error}</span>
          </div>
        )}
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={userSentence}
            onChange={(e) => setUserSentence(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !loadingStory && !loadingImage && isUsersTurn) {
                handleUserSubmit();
              }
            }}
            placeholder={isUsersTurn && !loadingStory && !loadingImage ? 'Write your sentence here...' : 'Waiting for AI...'}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-base transition duration-150 ease-in-out"
            disabled={loadingStory || loadingImage || !isUsersTurn || gameEnded}
            aria-label="Enter your story sentence"
          />
          <Button onClick={handleUserSubmit} disabled={loadingStory || loadingImage || !isUsersTurn || gameEnded}>
            {loadingStory || loadingImage ? <LoadingSpinner /> : 'Send'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default GamePage;