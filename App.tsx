import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { ReservationInput } from './components/ReservationInput';
import { ResultDisplay } from './components/ResultDisplay';
import { HistoryDisplay } from './components/HistoryDisplay';
import { processReservationWithGemini } from './services/geminiService';

// Custom hook to manage state in localStorage
function useLocalStorage<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key “${key}”:`, error);
      return initialValue;
    }
  });

  const setValue: React.Dispatch<React.SetStateAction<T>> = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(`Error setting localStorage key “${key}”:`, error);
    }
  };
  
  return [storedValue, setValue];
}


const App: React.FC = () => {
  const [inputText, setInputText] = useLocalStorage<string>('reservation-app-input', '');
  const [outputText, setOutputText] = useLocalStorage<string>('reservation-app-output', '');
  const [history, setHistory] = useLocalStorage<string[]>('reservation-app-history', []);
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastDeleted, setLastDeleted] = useState<{ item?: string; history?: string[]; index?: number } | null>(null);
  const [showUndo, setShowUndo] = useState<boolean>(false);

  useEffect(() => {
    if (showUndo) {
      const timer = setTimeout(() => setShowUndo(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [showUndo]);

  const handleProcessReservation = useCallback(async () => {
    if (!inputText.trim()) {
      setError('먼저 예약 내용을 붙여넣어 주세요.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setOutputText('');

    try {
      const result = await processReservationWithGemini(inputText);
      setOutputText(result);
      setHistory(prevHistory => [result, ...prevHistory]);
    } catch (e) {
      console.error(e);
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError('알 수 없는 오류가 발생했습니다. 자세한 내용은 콘솔을 확인해 주세요.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [inputText, setOutputText, setHistory]);

  const handleClearInput = () => {
    setInputText('');
  };

  const handleClearHistory = () => {
    setLastDeleted({ history: [...history] });
    setHistory([]);
    setOutputText('');
    setShowUndo(true);
  };

  const handleDeleteHistoryItem = (indexToDelete: number) => {
    const itemToDelete = history[indexToDelete];
    setLastDeleted({ item: itemToDelete, index: indexToDelete });
    setHistory(prevHistory => prevHistory.filter((_, index) => index !== indexToDelete));
    setShowUndo(true);
  };

  const handleUndo = () => {
    if (!lastDeleted) return;

    if (lastDeleted.history) {
      setHistory(lastDeleted.history);
    } else if (lastDeleted.item !== undefined && lastDeleted.index !== undefined) {
      setHistory(prev => {
        const newHistory = [...prev];
        newHistory.splice(lastDeleted.index!, 0, lastDeleted.item!);
        return newHistory;
      });
    }
    
    setLastDeleted(null);
    setShowUndo(false);
  };

  return (
    <div className="min-h-screen bg-transparent text-slate-200 font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {showUndo && (
          <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50 bg-slate-800 border border-cyan-500/50 text-slate-100 px-6 py-3 rounded-full shadow-2xl flex items-center space-x-4 animate-bounce-subtle">
            <span>기록이 삭제되었습니다.</span>
            <button 
              onClick={handleUndo}
              className="text-cyan-400 hover:text-cyan-300 font-bold underline transition-colors"
            >
              되돌리기
            </button>
            <button 
              onClick={() => setShowUndo(false)}
              className="text-slate-500 hover:text-slate-300 ml-2"
            >
              ✕
            </button>
          </div>
        )}
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <ReservationInput
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onSubmit={handleProcessReservation}
              isLoading={isLoading}
              onClear={handleClearInput}
            />
            <ResultDisplay
              resultText={outputText}
              isLoading={isLoading}
              error={error}
            />
          </div>
          <HistoryDisplay
            history={history}
            onClearHistory={handleClearHistory}
            onDeleteItem={handleDeleteHistoryItem}
          />
        </div>
      </main>
    </div>
  );
};

export default App;