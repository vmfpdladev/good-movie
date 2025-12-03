'use client';

import { useEffect, useState } from 'react';
import { type Video } from '@/lib/tmdb';
import { tmdb } from '@/lib/tmdb';
import Image from 'next/image';
import { type Movie } from '@/lib/tmdb';

interface MovieTrailerModalProps {
  movie: Movie | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function MovieTrailerModal({ movie, isOpen, onClose }: MovieTrailerModalProps) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && movie) {
      fetchVideos();
    } else {
      setVideos([]);
      setSelectedVideo(null);
      setError(null);
    }
  }, [isOpen, movie]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const fetchVideos = async () => {
    if (!movie) return;

    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/movies/videos?movieId=${movie.id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch videos');
      }
      const data = await response.json();
      
      // 트레일러와 티저만 필터링 (YouTube 비디오만)
      const trailerVideos = data.results?.filter(
        (video: Video) => 
          video.site === 'YouTube' && 
          (video.type === 'Trailer' || video.type === 'Teaser')
      ) || [];
      
      setVideos(trailerVideos);
      
      // 공식 트레일러를 우선 선택, 없으면 첫 번째 트레일러
      const officialTrailer = trailerVideos.find((v: Video) => v.official && v.type === 'Trailer');
      setSelectedVideo(officialTrailer || trailerVideos[0] || null);
    } catch (error) {
      console.error('Error fetching videos:', error);
      setError('트레일러를 불러올 수 없습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !movie) return null;

  const getYouTubeEmbedUrl = (videoKey: string) => {
    return `https://www.youtube.com/embed/${videoKey}?autoplay=1&rel=0`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white dark:bg-gray-800 rounded-lg shadow-xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            {movie.poster_path && (
              <div className="relative w-16 h-24 flex-shrink-0 rounded overflow-hidden bg-gray-200 dark:bg-gray-700">
                <Image
                  src={tmdb.getPosterUrl(movie.poster_path)}
                  alt={movie.title}
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold truncate">{movie.title}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {movie.release_date?.split('-')[0]} • ⭐ {movie.vote_average.toFixed(1)}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="ml-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
            aria-label="Close"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* 비디오 영역 */}
        <div className="flex-1 overflow-y-auto">
          {loading && (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 dark:border-gray-100"></div>
            </div>
          )}

          {error && (
            <div className="p-8 text-center">
              <p className="text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          {!loading && !error && selectedVideo && (
            <div className="p-4">
              <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden mb-4">
                <iframe
                  src={getYouTubeEmbedUrl(selectedVideo.key)}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={selectedVideo.name}
                />
              </div>
              <h3 className="font-semibold mb-2">{selectedVideo.name}</h3>
            </div>
          )}

          {!loading && !error && videos.length === 0 && (
            <div className="p-8 text-center">
              <p className="text-gray-600 dark:text-gray-400">
                이 영화의 트레일러가 없습니다.
              </p>
            </div>
          )}

          {/* 다른 비디오 목록 */}
          {!loading && !error && videos.length > 1 && (
            <div className="px-4 pb-4">
              <h3 className="font-semibold mb-3">다른 트레일러</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {videos.map((video) => (
                  <button
                    key={video.id}
                    onClick={() => setSelectedVideo(video)}
                    className={`relative aspect-video rounded overflow-hidden transition-all ${
                      selectedVideo?.id === video.id
                        ? 'ring-2 ring-blue-500'
                        : 'hover:opacity-80'
                    }`}
                  >
                    <div className="absolute inset-0 bg-black flex items-center justify-center">
                      <img
                        src={`https://img.youtube.com/vi/${video.key}/mqdefault.jpg`}
                        alt={video.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <svg
                          className="w-12 h-12 text-white opacity-90"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">
                      <p className="text-white text-xs truncate">{video.name}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

