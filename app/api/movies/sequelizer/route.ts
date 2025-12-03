// 인과 관계 추천 API

import { NextRequest, NextResponse } from 'next/server';
import { tmdb } from '@/lib/tmdb';

export async function POST(request: NextRequest) {
  try {
    // API 키 확인
    if (!process.env.NEXT_PUBLIC_TMDB_API_KEY) {
      return NextResponse.json(
        { error: 'TMDb API key is not configured' },
        { status: 500 }
      );
    }

    const { movieId } = await request.json();

    if (!movieId) {
      return NextResponse.json(
        { error: 'Movie ID is required' },
        { status: 400 }
      );
    }

    // 영화 상세 정보 가져오기
    const movieDetails = await tmdb.getMovieDetails(Number(movieId));

    const allMovies: any[] = [];
    const seenIds = new Set<number>([Number(movieId)]);

    // 1. TMDb 공식 추천 영화
    if (movieDetails.recommendations?.results) {
      movieDetails.recommendations.results.forEach(movie => {
        if (!seenIds.has(movie.id) && movie.poster_path) {
          allMovies.push({ ...movie, source: 'recommendations' });
          seenIds.add(movie.id);
        }
      });
    }

    // 2. 키워드 기반 추천
    if (movieDetails.keywords?.keywords) {
      for (const keyword of movieDetails.keywords.keywords.slice(0, 5)) {
        try {
          const response = await tmdb.getMoviesByKeyword(keyword.id, 1);
          response.results.forEach(movie => {
            if (!seenIds.has(movie.id) && movie.poster_path) {
              allMovies.push({ ...movie, source: 'keywords', keyword: keyword.name });
              seenIds.add(movie.id);
            }
          });
        } catch (error) {
          console.error(`Error fetching keyword ${keyword.id}:`, error);
        }
      }
    }

    // 3. 같은 장르의 인기 영화
    if (movieDetails.genres && movieDetails.genres.length > 0) {
      for (const genre of movieDetails.genres.slice(0, 2)) {
        try {
          const response = await tmdb.getMoviesByGenre(genre.id, 1);
          response.results.forEach(movie => {
            if (!seenIds.has(movie.id) && movie.poster_path) {
              allMovies.push({ ...movie, source: 'genre', genre: genre.name });
              seenIds.add(movie.id);
            }
          });
        } catch (error) {
          console.error(`Error fetching genre ${genre.id}:`, error);
        }
      }
    }

    // 평점과 인기도로 정렬
    allMovies.sort((a, b) => {
      const scoreA = a.vote_average * Math.log10(a.vote_count + 1) * a.popularity;
      const scoreB = b.vote_average * Math.log10(b.vote_count + 1) * b.popularity;
      return scoreB - scoreA;
    });

    // 상위 20개만 반환
    const recommendedMovies = allMovies.slice(0, 20);

    return NextResponse.json({
      originalMovie: movieDetails,
      movies: recommendedMovies,
    });
  } catch (error) {
    console.error('Error in sequelizer recommendation:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

