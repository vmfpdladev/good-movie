// 무드 & 색감 기반 추천 API

import { NextRequest, NextResponse } from 'next/server';
import { tmdb } from '@/lib/tmdb';
import { getMoodById } from '@/lib/mood-mapping';

export async function POST(request: NextRequest) {
  try {
    // API 키 확인
    if (!process.env.NEXT_PUBLIC_TMDB_API_KEY) {
      return NextResponse.json(
        { error: 'TMDb API key is not configured' },
        { status: 500 }
      );
    }

    const { moodId } = await request.json();

    if (!moodId) {
      return NextResponse.json(
        { error: 'Mood ID is required' },
        { status: 400 }
      );
    }

    const mood = getMoodById(moodId);
    if (!mood) {
      return NextResponse.json(
        { error: 'Invalid mood ID' },
        { status: 400 }
      );
    }

    // 여러 장르와 키워드를 조합하여 영화 검색
    const allMovies: any[] = [];
    const seenIds = new Set<number>();

    // 장르 기반 검색
    for (const genreId of mood.genreIds) {
      try {
        const response = await tmdb.getMoviesByGenre(genreId, 1);
        response.results.forEach(movie => {
          if (!seenIds.has(movie.id) && movie.poster_path) {
            allMovies.push(movie);
            seenIds.add(movie.id);
          }
        });
      } catch (error) {
        console.error(`Error fetching genre ${genreId}:`, error);
      }
    }

    // 키워드 기반 검색 (상위 키워드만)
    for (const keyword of mood.keywords.slice(0, 2)) {
      try {
        const keywordSearch = await tmdb.searchKeywords(keyword);
        if (keywordSearch.results.length > 0) {
          const keywordId = keywordSearch.results[0].id;
          const response = await tmdb.getMoviesByKeyword(keywordId, 1);
          response.results.forEach(movie => {
            if (!seenIds.has(movie.id) && movie.poster_path) {
              allMovies.push(movie);
              seenIds.add(movie.id);
            }
          });
        }
      } catch (error) {
        console.error(`Error fetching keyword ${keyword}:`, error);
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
      mood,
      movies: recommendedMovies,
    });
  } catch (error) {
    console.error('Error in vibe recommendation:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

