/**
 * Hook tìm kiếm phim
 */

import { useMemo } from 'react';
import { Movie } from '@/types/movie';

interface UseMovieSearchOptions {
  movies: Movie[];
  query: string;
  filterFavorites?: boolean;
}

export function useMovieSearch({ movies, query, filterFavorites = false }: UseMovieSearchOptions) {
  const searchResults = useMemo(() => {
    let filteredMovies = movies;

    if (filterFavorites) {
      filteredMovies = filteredMovies.filter(movie => movie.isFavorite);
    }

    if (!query.trim()) {
      return filteredMovies;
    }

    const lowerQuery = query.toLowerCase().trim();
    return filteredMovies.filter(
      movie =>
        movie.title.toLowerCase().includes(lowerQuery) ||
        movie.original_title.toLowerCase().includes(lowerQuery) ||
        movie.overview.toLowerCase().includes(lowerQuery)
    );
  }, [movies, query, filterFavorites]);

  const hasNoResults = searchResults.length === 0;
  const isSearching = query.trim().length > 0;

  return {
    searchResults,
    hasNoResults,
    isSearching,
  };
}
