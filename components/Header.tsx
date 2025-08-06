
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-20">
      <div className="max-w-md mx-auto px-4 py-3">
        <h1 className="text-xl font-bold text-brand-primary text-center tracking-tight">
          Baby Tracker AI
        </h1>
      </div>
    </header>
  );
};
