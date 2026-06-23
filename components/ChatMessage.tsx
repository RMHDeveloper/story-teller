import React from 'react';
import { StoryMessage } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface ChatMessageProps {
  message: StoryMessage;
  isLoadingImage?: boolean; // New prop to indicate if image is loading
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, isLoadingImage }) => {
  const isUser = message.sender === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`max-w-[70%] p-3 rounded-lg shadow-md ${
          isUser
            ? 'bg-blue-600 text-white rounded-br-none'
            : 'bg-gray-100 text-gray-800 rounded-bl-none'
        }`}
        role="complementary"
        aria-label={`Story message from ${isUser ? 'user' : 'model'}`}
      >
        <p className="text-sm sm:text-base">{message.text}</p>
        {(isLoadingImage || message.imageUrl) && (
          <div className="mt-2 w-full flex justify-center">
            {isLoadingImage ? (
              <LoadingSpinner />
            ) : (
              message.imageUrl && (
                <img
                  src={message.imageUrl}
                  alt="Story visual"
                  className="rounded-lg max-h-40 w-full object-cover mt-2"
                  aria-live="polite"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
