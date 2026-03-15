/**
 * Types cho ứng dụng Movie
 */

import { TMDBMovie } from '@/constants/api';

/**
 * Movie với trạng thái yêu thích
 */
export interface Movie extends TMDBMovie {
  isFavorite?: boolean;
}

/**
 * Dữ liệu cache lưu trong AsyncStorage
 */
export interface MoviesCache {
  movies: TMDBMovie[];
  timestamp: number;
  lastPage: number;
}

/**
 * Context state cho MovieProvider
 */
export interface MovieContextState {
  movies: Movie[];
  favoriteIds: Set<number>;
  isOnline: boolean;
  isLoading: boolean;
  error: string | null;
  lastSyncTime: number | null;
  searchQuery: string;
}

/**
 * Context actions
 */
export interface MovieContextActions {
  toggleFavorite: (movieId: number) => void;
  loadMovies: (forceRefresh?: boolean) => Promise<void>;
  setSearchQuery: (query: string) => void;
  getMovieById: (movieId: number) => Movie | undefined;
  getFavoriteMovies: () => Movie[];
  getSearchResults: () => Movie[];
}

/**
 * MovieContext value (state + actions)
 */
export interface MovieContextValue extends MovieContextState, MovieContextActions {}
