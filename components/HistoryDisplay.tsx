
import React, { useState, useEffect } from 'react';
import { CopyIcon, CheckIcon, TrashIcon } from './icons';

interface HistoryDisplayProps {
  history: string[];
  onClearHistory: () => void;
  onDeleteItem: (index: number) => void;
}

export const HistoryDisplay: React.FC<HistoryDisplayProps> = React.memo(({ history, onClearHistory, onDeleteItem }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (copiedIndex !== null) {
      const timer = setTimeout(() => setCopiedIndex(null), 2000);
      return () => clearTimeout(timer);
    }
  }, [copiedIndex]);

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
  };

  if (history.length === 0) {
    return null;
  }

  return (
    <div className="mt-12 pb-20">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold text-slate-100">처리 기록</h2>
        <button
          onClick={onClearHistory}
          className="flex items-center text-sm bg-red-800 hover:bg-red-700 text-slate-200 font-semibold py-2 px-3 rounded-md transition-colors duration-300"
        >
          <TrashIcon />
          기록 삭제
        </button>
      </div>
      <div className="space-y-4">
        {history.map((item, index) => (
          <div key={index} className="bg-slate-800 p-4 rounded-lg shadow-lg relative group transition-shadow hover:shadow-cyan-500/10">
            <div className="absolute top-3 right-3 flex items-center space-x-2 opacity-50 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => handleCopy(item, index)}
                aria-label={`Copy history item ${index + 1}`}
                className="flex items-center bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold py-1 px-2 rounded-md transition-colors duration-300 text-xs"
              >
                {copiedIndex === index ? (
                  <>
                    <CheckIcon />
                    복사됨
                  </>
                ) : (
                  <>
                    <CopyIcon />
                    복사
                  </>
                )}
              </button>
              <button
                onClick={() => onDeleteItem(index)}
                title="Delete this item"
                aria-label={`Delete history item ${index + 1}`}
                className="flex items-center justify-center bg-slate-700 hover:bg-red-800/80 text-slate-200 w-7 h-7 rounded-md transition-colors duration-300"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            </div>
            <pre className="whitespace-pre-wrap break-words text-sm text-slate-300 pr-28 max-h-[500px] overflow-y-auto custom-scrollbar">
              {item}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
});
