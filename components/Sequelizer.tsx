'use client';

import { useState } from 'react';
import { tmdb, type Movie } from '@/lib/tmdb';
import Image from 'next/image';
import MovieTrailerModal from './MovieTrailerModal';

export default function Sequelizer() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [recommendedMovies, setRecommendedMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trailerMovie, setTrailerMovie] = useState<Movie | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      setError(null);
      return;
    }

    setSearching(true);
    setError(null);
    try {
      const response = await fetch(`/api/movies/search?q=${encodeURIComponent(query)}`);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to search movies');
      }
      const data = await response.json();
      setSearchResults(data.results || []);
      
      if (!data.results || data.results.length === 0) {
        setError('검색 결과가 없습니다. 다른 키워드로 검색해보세요.');
      }
    } catch (error) {
      console.error('Error searching movies:', error);
      setError(error instanceof Error ? error.message : '영화 검색 중 오류가 발생했습니다.');
    } finally {
      setSearching(false);
    }
  };

  const handleMovieSelect = async (movie: Movie) => {
    setSelectedMovie(movie);
    setRecommendedMovies([]);
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/movies/sequelizer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ movieId: movie.id }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to fetch recommendations');
      }

      const data = await response.json();
      setRecommendedMovies(data.movies || []);
      
      if (!data.movies || data.movies.length === 0) {
        setError('추천 영화를 찾을 수 없습니다.');
      }
    } catch (error) {
      console.error('Error fetching sequelizer recommendations:', error);
      setError(error instanceof Error ? error.message : '영화 추천을 가져오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-2">The Sequelizer</h2>
        <p className="text-gray-600 dark:text-gray-400">
          이 영화를 보고나서 볼 다음 영화는?
        </p>
      </div>

      <div className="mb-6">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              handleSearch(e.target.value);
            }}
            placeholder="영화 제목을 검색하세요..."
            className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {searching && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-900 dark:border-gray-100"></div>
            </div>
          )}
        </div>

        {error && searchQuery && (
          <div className="mt-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {searchResults.length > 0 && (
          <div className="mt-2 max-h-64 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
            {searchResults.map((movie) => (
              <button
                key={movie.id}
                onClick={() => {
                  handleMovieSelect(movie);
                  setSearchQuery('');
                  setSearchResults([]);
                }}
                className="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3"
              >
                {movie.poster_path && (
                  <div className="relative w-12 h-16 flex-shrink-0 rounded overflow-hidden bg-gray-200 dark:bg-gray-700">
                    <Image
                      src={tmdb.getPosterUrl(movie.poster_path)}
                      alt={movie.title}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium truncate">{movie.title}</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                    {movie.release_date?.split('-')[0]} • ⭐ {movie.vote_average.toFixed(1)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {selectedMovie && (
        <div 
          onClick={() => {
            setTrailerMovie(selectedMovie);
            setIsModalOpen(true);
          }}
          className="mb-8 p-4 rounded-lg bg-gray-50 dark:bg-gray-800 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <div className="flex gap-4">
            {selectedMovie.poster_path && (
              <div className="relative w-24 h-36 flex-shrink-0 rounded overflow-hidden bg-gray-200 dark:bg-gray-700">
                <Image
                  src={tmdb.getPosterUrl(selectedMovie.poster_path)}
                  alt={selectedMovie.title}
                  fill
                  className="object-cover"
                  sizes="96px"
                />
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-xl font-bold">{selectedMovie.title}</h3>
                <span className="text-xs text-blue-600 dark:text-blue-400">트레일러 보기</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                {selectedMovie.overview || '설명이 없습니다.'}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                ⭐ {selectedMovie.vote_average.toFixed(1)} • {selectedMovie.release_date?.split('-')[0]}
              </p>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 dark:border-gray-100"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">추천 영화를 찾는 중...</p>
        </div>
      )}

      {error && selectedMovie && !loading && (
        <div className="text-center py-8 px-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {recommendedMovies.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold mb-4">
            {selectedMovie?.title}를 보고나서 볼 영화
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {recommendedMovies.map((movie) => (
              <div
                key={movie.id}
                onClick={() => {
                  setTrailerMovie(movie);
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
        movie={trailerMovie}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setTrailerMovie(null);
        }}
      />
    </div>
  );
}

