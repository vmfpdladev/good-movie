'use client';

import { useState } from 'react';
import VibeMatcher from '@/components/VibeMatcher';
import Sequelizer from '@/components/Sequelizer';

type RecommendationMode = 'vibe' | 'sequelizer';

export default function Home() {
  const [mode, setMode] = useState<RecommendationMode>('vibe');

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Good Movie
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            당신만의 특별한 영화를 찾아보세요
          </p>
        </header>

        <div className="flex justify-center gap-4 mb-8">
          <button
            onClick={() => setMode('vibe')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              mode === 'vibe'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            The Vibe Matcher
          </button>
          <button
            onClick={() => setMode('sequelizer')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              mode === 'sequelizer'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            The Sequelizer
          </button>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 md:p-8">
          {mode === 'vibe' ? <VibeMatcher /> : <Sequelizer />}
        </div>

        <footer className="text-center mt-12 text-gray-500 dark:text-gray-400 text-sm">
          <p>Powered by Yeonju</p>
        </footer>
      </div>
    </div>
  );
}
