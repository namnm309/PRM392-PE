/**
 * Cấu hình API cho TMDB (The Movie Database)
 */

// API Read Access Token - Lưu ý: Trong production nên dùng biến môi trường
const TMDB_ACCESS_TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJiZjEzMWVjYzc3YzE5MWVlZTRmMzk3M2NhNzk1N2I2YiIsIm5iZiI6MTc3MzE2NDk0NC4xNzUsInN1YiI6IjY5YjA1OTkwYmY4NzAzM2RjNDc5NTJkOSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.BsB2fxYSNiYL79kXSY1BQ0oeeKdMhaQ9jSwohqm6qtM';

export const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
export const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

/**
 * Hàm helper để gọi TMDB API với Bearer Token
 */
async function tmdbFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${TMDB_BASE_URL}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${TMDB_ACCESS_TOKEN}`,
      'Content-Type': 'application/json;charset=utf-8',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`Lỗi TMDB API: ${response.status} - ${response.statusText}`);
  }

  return response.json();
}

/**
 * Lấy danh sách phim phổ biến
 */
export async function fetchPopularMovies(page: number = 1) {
  return tmdbFetch<TMDBMovieResponse>(
    `/movie/popular?language=vi-VN&page=${page}`
  );
}

/**
 * Lấy danh sách phim top rated
 */
export async function fetchTopRatedMovies(page: number = 1) {
  return tmdbFetch<TMDBMovieResponse>(
    `/movie/top_rated?language=vi-VN&page=${page}`
  );
}

/**
 * Lấy chi tiết một phim
 */
export async function fetchMovieDetail(movieId: number) {
  return tmdbFetch<TMDBMovie>(
    `/movie/${movieId}?language=vi-VN`
  );
}

/**
 * Tìm kiếm phim theo tên
 */
export async function searchMovies(query: string, page: number = 1) {
  return tmdbFetch<TMDBMovieResponse>(
    `/search/movie?language=vi-VN&query=${encodeURIComponent(query)}&page=${page}`
  );
}

/**
 * Lấy danh sách video (trailer) của phim
 */
export async function fetchMovieVideos(movieId: number) {
  return tmdbFetch<TMDBVideoResponse>(
    `/movie/${movieId}/videos?language=en-US`
  );
}

/**
 * Lấy dàn diễn viên của phim
 */
export async function fetchMovieCredits(movieId: number) {
  return tmdbFetch<TMDBCreditsResponse>(
    `/movie/${movieId}/credits?language=vi-VN`
  );
}

/**
 * Lấy danh sách thể loại phim
 */
export async function fetchGenres() {
  return tmdbFetch<TMDBGenreResponse>(
    `/genre/movie/list?language=vi-VN`
  );
}

/**
 * Tạo URL đầy đủ cho poster/backdrop image
 */
export function getImageUrl(path: string | null, size: 'w185' | 'w342' | 'w500' | 'w780' | 'original' = 'w500'): string {
  if (!path) {
    return 'https://via.placeholder.com/500x750?text=No+Image';
  }
  return `${TMDB_IMAGE_BASE_URL}/${size}${path}`;
}

/**
 * Interface cho response danh sách phim từ TMDB
 */
export interface TMDBMovieResponse {
  page: number;
  results: TMDBMovie[];
  total_pages: number;
  total_results: number;
}

/**
 * Interface cho dữ liệu phim từ TMDB
 */
export interface TMDBMovie {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  adult: boolean;
  genre_ids?: number[];
  original_language: string;
  video: boolean;
}

/**
 * Interface cho response video từ TMDB
 */
export interface TMDBVideoResponse {
  id: number;
  results: TMDBVideo[];
}

export interface TMDBVideo {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

/**
 * Interface cho response credits từ TMDB
 */
export interface TMDBCreditsResponse {
  id: number;
  cast: TMDBCast[];
}

export interface TMDBCast {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

/**
 * Interface cho response thể loại từ TMDB
 */
export interface TMDBGenreResponse {
  genres: TMDBGenre[];
}

export interface TMDBGenre {
  id: number;
  name: string;
}
