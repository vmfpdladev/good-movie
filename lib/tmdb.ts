// TMDb API 클라이언트

const TMDB_API_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids?: number[];
  genres?: Genre[];
  popularity: number;
}

export interface Genre {
  id: number;
  name: string;
}

export interface Keyword {
  id: number;
  name: string;
}

export interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  size: number;
  official: boolean;
  published_at: string;
}

export interface VideoResponse {
  id: number;
  results: Video[];
}

export interface MovieResponse {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

export interface MovieDetails extends Movie {
  keywords?: {
    keywords: Keyword[];
  };
  recommendations?: {
    results: Movie[];
  };
  genres: Genre[];
}

class TMDBClient {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY || '';
    if (!this.apiKey) {
      console.warn('TMDb API key is not set. Please set NEXT_PUBLIC_TMDB_API_KEY in your .env.local file');
    }
  }

  private async fetchAPI<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${TMDB_API_BASE}${endpoint}`);
    url.searchParams.set('api_key', this.apiKey);
    url.searchParams.set('language', 'ko-KR');
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.set(key, value);
      });
    }

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`TMDb API error: ${response.statusText}`);
    }
    return response.json();
  }

  // 영화 검색
  async searchMovies(query: string, page: number = 1): Promise<MovieResponse> {
    return this.fetchAPI<MovieResponse>('/search/movie', {
      query,
      page: page.toString(),
    });
  }

  // 영화 상세 정보
  async getMovieDetails(movieId: number): Promise<MovieDetails> {
    return this.fetchAPI<MovieDetails>(`/movie/${movieId}`, {
      append_to_response: 'keywords,recommendations',
    });
  }

  // 키워드로 영화 검색
  async getMoviesByKeyword(keywordId: number, page: number = 1): Promise<MovieResponse> {
    return this.fetchAPI<MovieResponse>(`/keyword/${keywordId}/movies`, {
      page: page.toString(),
    });
  }

  // 장르로 영화 검색
  async getMoviesByGenre(genreId: number, page: number = 1): Promise<MovieResponse> {
    return this.fetchAPI<MovieResponse>('/discover/movie', {
      with_genres: genreId.toString(),
      page: page.toString(),
      sort_by: 'popularity.desc',
    });
  }

  // 영화 추천
  async getMovieRecommendations(movieId: number, page: number = 1): Promise<MovieResponse> {
    return this.fetchAPI<MovieResponse>(`/movie/${movieId}/recommendations`, {
      page: page.toString(),
    });
  }

  // 인기 영화
  async getPopularMovies(page: number = 1): Promise<MovieResponse> {
    return this.fetchAPI<MovieResponse>('/movie/popular', {
      page: page.toString(),
    });
  }

  // 장르 목록
  async getGenres(): Promise<{ genres: Genre[] }> {
    return this.fetchAPI<{ genres: Genre[] }>('/genre/movie/list');
  }

  // 키워드 검색
  async searchKeywords(query: string): Promise<{ results: Keyword[] }> {
    return this.fetchAPI<{ results: Keyword[] }>('/search/keyword', {
      query,
    });
  }

  // 영화 비디오 가져오기
  async getMovieVideos(movieId: number): Promise<VideoResponse> {
    return this.fetchAPI<VideoResponse>(`/movie/${movieId}/videos`);
  }

  // 이미지 URL 생성
  getImageUrl(path: string | null, size: 'w200' | 'w300' | 'w500' | 'w780' | 'original' = 'w500'): string {
    if (!path) return '/placeholder-movie.png';
    return `${TMDB_IMAGE_BASE}/${size}${path}`;
  }

  // 포스터 URL
  getPosterUrl(path: string | null): string {
    return this.getImageUrl(path, 'w500');
  }

  // 백드롭 URL
  getBackdropUrl(path: string | null): string {
    return this.getImageUrl(path, 'w780');
  }
}

export const tmdb = new TMDBClient();

