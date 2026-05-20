import React, { useState, useEffect } from 'react';
import { CopyIcon, CheckIcon, LoadingSpinnerIcon, ErrorIcon } from './icons';

interface ResultDisplayProps {
  resultText: string;
  isLoading: boolean;
  error: string | null;
}

const PlaceholderIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-slate-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);

export const ResultDisplay: React.FC<ResultDisplayProps> = React.memo(({ resultText, isLoading, error }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copied]);

  const handleCopy = () => {
    if (resultText) {
      navigator.clipboard.writeText(resultText);
      setCopied(true);
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-slate-400">
          <LoadingSpinnerIcon />
          <p className="mt-4 text-lg">AI가 데이터를 처리하고 있습니다...</p>
        </div>
      );
    }
    if (error) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-center p-4">
          <ErrorIcon />
          <h3 className="text-lg font-semibold text-red-400 mb-2">처리 실패</h3>
          <p className="text-red-300">{error}</p>
        </div>
      );
    }
    if (resultText) {
      return (
        <pre className="whitespace-pre-wrap break-words text-sm text-slate-200">
          {resultText}
        </pre>
      );
    }
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-500">
        <PlaceholderIcon />
        <p>처리된 결과가 여기에 표시됩니다.</p>
      </div>
    );
  };

  return (
    <div className="bg-slate-800 p-6 rounded-lg shadow-2xl relative flex flex-col h-full min-h-[550px] lg:min-h-0">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-slate-100">
          2. 형식화된 결과
        </h2>
        {resultText && !isLoading && (
          <button
            onClick={handleCopy}
            className="flex items-center bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold py-2 px-3 rounded-md transition-colors duration-300 text-sm"
          >
            {copied ? (
              <>
                <CheckIcon />
                복사 완료!
              </>
            ) : (
              <>
                <CopyIcon />
                복사
              </>
            )}
          </button>
        )}
      </div>
      <div 
        className="w-full flex-grow bg-slate-900 border border-slate-700 rounded-md p-4 overflow-y-auto"
        role="status"
        aria-live="polite"
      >
        {renderContent()}
      </div>
    </div>
  );
});