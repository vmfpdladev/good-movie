'use client';

import { useState } from 'react';
import { MOODS, type MoodConfig } from '@/lib/mood-mapping';
import { tmdb, type Movie } from '@/lib/tmdb';
import Image from 'next/image';
import MovieTrailerModal from './MovieTrailerModal';

export default function VibeMatcher() {
  const [selectedMood, setSelectedMood] = useState<MoodConfig | null>(null);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleMoodSelect = async (mood: MoodConfig) => {
    setSelectedMood(mood);
    setLoading(true);
    setMovies([]);
    setError(null);

    try {
      const response = await fetch('/api/movies/vibe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ moodId: mood.id }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to fetch recommendations');
      }

      const data = await response.json();
      setMovies(data.movies || []);
      
      if (!data.movies || data.movies.length === 0) {
        setError('추천 영화를 찾을 수 없습니다. 다른 무드를 선택해보세요.');
      }
    } catch (error) {
      console.error('Error fetching vibe recommendations:', error);
      setError(error instanceof Error ? error.message : '영화 추천을 가져오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-2">The Vibe Matcher</h2>
        <p className="text-gray-600 dark:text-gray-400">
          무드와 색감을 기반으로 영화를 추천받으세요
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {MOODS.map((mood) => (
          <button
            key={mood.id}
            onClick={() => handleMoodSelect(mood)}
            className={`p-4 rounded-lg border-2 transition-all ${
              selectedMood?.id === mood.id
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
            }`}
          >
            <div className="flex gap-2 mb-2">
              {mood.colorPalette.slice(0, 4).map((color, idx) => (
                <div
                  key={idx}
                  className="w-6 h-6 rounded"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <h3 className="font-semibold text-sm mb-1">{mood.name}</h3>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              {mood.description}
            </p>
          </button>
        ))}
      </div>

      {loading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 dark:border-gray-100"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">추천 영화를 찾는 중...</p>
        </div>
      )}

      {error && (
        <div className="text-center py-8 px-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {movies.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold mb-4">
            {selectedMood?.name} 무드의 영화 추천
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {movies.map((movie) => (
              <div
                key={movie.id}
                onClick={() => {
                  setSelectedMovie(movie);
                  setIsModalOpen(true);
                }}
                className="group cursor-pointer transform transition-transform hover:scale-105"
              >
                <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-800 mb-2">
                  {movie.poster_path ? (
                    <Image
                      src={tmdb.getPosterUrl(movie.poster_path)}
                      alt={movie.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      No Image
                    </div>
                  )}
                </div>
                <h4 className="font-medium text-sm line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  {movie.title}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  ⭐ {movie.vote_average.toFixed(1)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <MovieTrailerModal
        movie={selectedMovie}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedMovie(null);
        }}
      />
    </div>
  );
}

