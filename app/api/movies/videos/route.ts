// 영화 비디오 API

import { NextRequest, NextResponse } from 'next/server';
import { tmdb } from '@/lib/tmdb';

export async function GET(request: NextRequest) {
  try {
    // API 키 확인
    if (!process.env.NEXT_PUBLIC_TMDB_API_KEY) {
      return NextResponse.json(
        { error: 'TMDb API key is not configured' },
        { status: 500 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const movieId = searchParams.get('movieId');

    if (!movieId) {
      return NextResponse.json(
        { error: 'Movie ID is required' },
        { status: 400 }
      );
    }

    const response = await tmdb.getMovieVideos(Number(movieId));

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching movie videos:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

