
import React from 'react';

export const Header: React.FC = React.memo(() => {
  return (
    <header className="bg-slate-800 shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <h1 className="text-2xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-300">
          예약 처리 AI
        </h1>
        <p className="text-slate-400 mt-1">
          일일 보고서 작성을 위해 아래에 예약 상세 내용을 붙여넣으세요.
        </p>
      </div>
    </header>
  );
});
