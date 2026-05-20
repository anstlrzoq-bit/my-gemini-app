
import React from 'react';
import { ProcessingIcon } from './icons';

interface ReservationInputProps {
  value: string;
  onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onSubmit: () => void;
  isLoading: boolean;
  onClear: () => void;
}

export const ReservationInput: React.FC<ReservationInputProps> = ({ value, onChange, onSubmit, isLoading, onClear }) => {
  return (
    <div className="bg-slate-800 p-6 rounded-lg shadow-2xl flex flex-col h-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-slate-100">
          1. 예약 이메일 내용 붙여넣기
        </h2>
        <button
          onClick={onClear}
          disabled={isLoading || !value}
          aria-label="Clear input text"
          className="text-sm bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-slate-100 font-semibold py-2 px-3 rounded-md transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          지우기
        </button>
      </div>
      <textarea
        value={value}
        onChange={onChange}
        placeholder="예약 이메일의 전체 내용을 여기에 붙여넣으세요..."
        className="w-full flex-grow bg-slate-900 border border-slate-700 rounded-md p-4 text-slate-300 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-300 resize-none min-h-[400px] lg:min-h-0"
        disabled={isLoading}
      />
      <button
        onClick={onSubmit}
        disabled={isLoading || !value}
        className="mt-4 w-full flex justify-center items-center bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 shadow-lg transform hover:scale-105 disabled:scale-100"
      >
        {isLoading ? (
          <>
            <ProcessingIcon />
            처리 중...
          </>
        ) : (
          '예약 처리하기'
        )}
      </button>
    </div>
  );
};
