import React, { useState, useCallback } from 'react';
import { HashRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import InitializationPage from './pages/InitializationPage';
import GamePage from './pages/GamePage';
import FinalePage from './pages/FinalePage';
import { Genre, Page, StoryMessage, FinaleData } from './types';
import { INITIAL_AGE } from './constants';

const AppContent: React.FC = () => {
  const navigate = useNavigate();
  const [age, setAge] = useState<number>(INITIAL_AGE);
  const [genre, setGenre] = useState<Genre | null>(null);
  const [storyHistory, setStoryHistory] = useState<StoryMessage[]>([]);
  const [finaleData, setFinaleData] = useState<FinaleData | null>(null);

  const setCurrentPage = useCallback((page: Page) => {
    navigate(`/${page}`);
  }, [navigate]);

  const resetGame = useCallback(() => {
    setAge(INITIAL_AGE);
    setGenre(null);
    setStoryHistory([]);
    setFinaleData(null);
  }, []);

  return (
    <Routes>
      <Route
        path="/"
        element={
          <InitializationPage
            setAge={setAge}
            setGenre={setGenre}
            setStoryHistory={setStoryHistory}
            setCurrentPage={setCurrentPage}
          />
        }
      />
      <Route
        path="/initialization"
        element={
          <InitializationPage
            setAge={setAge}
            setGenre={setGenre}
            setStoryHistory={setStoryHistory}
            setCurrentPage={setCurrentPage}
          />
        }
      />
      <Route
        path="/game"
        element={
          <GamePage
            age={age}
            genre={genre}
            storyHistory={storyHistory}
            setStoryHistory={setStoryHistory}
            setCurrentPage={setCurrentPage}
            setFinaleData={setFinaleData}
          />
        }
      />
      <Route
        path="/finale"
        element={
          <FinalePage
            finaleData={finaleData}
            setCurrentPage={setCurrentPage}
            resetGame={resetGame}
          />
        }
      />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

export default App;
