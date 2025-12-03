// 영화 검색 API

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
    const query = searchParams.get('q');
    const page = searchParams.get('page') || '1';

    if (!query) {
      return NextResponse.json(
        { error: 'Query parameter is required' },
        { status: 400 }
      );
    }

    const response = await tmdb.searchMovies(query, Number(page));

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error in movie search:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

