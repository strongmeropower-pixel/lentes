
import React from 'react';
import { LogoIcon } from './icons';

const Header: React.FC = () => {
  return (
    <header className="bg-white dark:bg-slate-800/50 shadow-md">
      <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <LogoIcon />
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white ml-3">
          Óptica Virtual AI
        </h1>
      </div>
    </header>
  );
};

export default Header;
