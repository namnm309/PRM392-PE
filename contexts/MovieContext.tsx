/**
 * MovieContext - Quản lý state toàn cục cho movies, favorites, online/offline
 */

import { fetchPopularMovies, fetchTopRatedMovies, TMDBMovie } from '@/constants/api';
import {
  addFavorite,
  getFavoriteIds as dbGetFavoriteIds,
  getAllMovies,
  getSyncTime,
  insertMovies,
  removeFavorite, setSyncTime
} from '@/constants/database';
import { Movie, MovieContextValue } from '@/types/movie';
import NetInfo from '@react-native-community/netinfo';
import React, { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';

// Context
const MovieContext = createContext<MovieContextValue | undefined>(undefined);

// Provider Props
interface MovieProviderProps {
  children: ReactNode;
}

/**
 * MovieProvider - Cung cấp state và logic cho toàn bộ app
 */
export function MovieProvider({ children }: MovieProviderProps) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  /**
   * Load favorites từ SQLite
   */
  const loadFavorites = useCallback(async () => {
    try {
      const ids = await dbGetFavoriteIds();
      setFavoriteIds(ids);
    } catch (err) {
      console.error('Lỗi khi tải danh sách yêu thích:', err);
    }
  }, []);

  /**
   * Load movies từ SQLite
   */
  const loadMoviesFromDB = useCallback(async (): Promise<TMDBMovie[]> => {
    try {
      return await getAllMovies();
    } catch (err) {
      console.error('Lỗi khi tải phim từ SQLite:', err);
      return [];
    }
  }, []);

  /**
   * Lưu movies vào SQLite
   */
  const saveMoviesToDB = useCallback(async (moviesData: TMDBMovie[]) => {
    try {
      await insertMovies(moviesData);
      const now = Date.now();
      await setSyncTime(now);
      setLastSyncTime(now);
    } catch (err) {
      console.error('Lỗi khi lưu phim vào SQLite:', err);
    }
  }, []);

  /**
   * Merge movies với favoriteIds để tạo Movie[]
   */
  const mergeMoviesWithFavorites = useCallback((moviesData: TMDBMovie[], favIds: Set<number>): Movie[] => {
    return moviesData.map(movie => ({
      ...movie,
      isFavorite: favIds.has(movie.id),
    }));
  }, []);

  /**
   * Load movies - từ API nếu online, từ cache nếu offline
   */
  const loadMovies = useCallback(async (forceRefresh: boolean = false) => {
    setIsLoading(true);
    setError(null);

    try {
      if (isOnline && forceRefresh) {
        // Fetch từ API
        const [popularResponse, topRatedResponse] = await Promise.all([
          fetchPopularMovies(1),
          fetchTopRatedMovies(1),
        ]);

        // Kết hợp cả hai danh sách, loại trùng lặp
        const combinedMovies = [
          ...popularResponse.results,
          ...topRatedResponse.results.filter(
            movie => !popularResponse.results.find(m => m.id === movie.id)
          ),
        ];

        // Lưu vào SQLite
        await saveMoviesToDB(combinedMovies);

        // Merge với favorites
        const mergedMovies = mergeMoviesWithFavorites(combinedMovies, favoriteIds);
        setMovies(mergedMovies);
      } else {
        // Load từ SQLite
        const cached = await loadMoviesFromDB();
        if (cached.length > 0) {
          const mergedMovies = mergeMoviesWithFavorites(cached, favoriteIds);
          setMovies(mergedMovies);
          const syncTime = await getSyncTime();
          setLastSyncTime(syncTime);
        } else if (!isOnline) {
          setError('Không có dữ liệu offline. Vui lòng kết nối internet để tải dữ liệu.');
        } else {
          // Online nhưng không có cache - fetch luôn
          await loadMovies(true);
          return;
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Lỗi không xác định';
      setError(`Lỗi khi tải phim: ${errorMessage}`);
      console.error('Lỗi loadMovies:', err);

      // Nếu lỗi khi online, thử load từ SQLite
      if (isOnline) {
        const cached = await loadMoviesFromDB();
        if (cached.length > 0) {
          const mergedMovies = mergeMoviesWithFavorites(cached, favoriteIds);
          setMovies(mergedMovies);
          const syncTime = await getSyncTime();
          setLastSyncTime(syncTime);
          setError('Không thể tải dữ liệu mới, đang hiển thị dữ liệu đã lưu.');
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, [isOnline, favoriteIds, saveMoviesToDB, loadMoviesFromDB, mergeMoviesWithFavorites]);

  /**
   * Toggle favorite cho một phim
   */
  const toggleFavorite = useCallback((movieId: number) => {
    setFavoriteIds(prevIds => {
      const newIds = new Set(prevIds);
      if (newIds.has(movieId)) {
        newIds.delete(movieId);
        removeFavorite(movieId);
      } else {
        newIds.add(movieId);
        addFavorite(movieId);
      }
      
      // Cập nhật movies state
      setMovies(prevMovies =>
        prevMovies.map(movie =>
          movie.id === movieId
            ? { ...movie, isFavorite: newIds.has(movieId) }
            : movie
        )
      );
      
      return newIds;
    });
  }, []);

  /**
   * Lấy movie theo ID
   */
  const getMovieById = useCallback((movieId: number): Movie | undefined => {
    return movies.find(movie => movie.id === movieId);
  }, [movies]);

  /**
   * Lấy danh sách phim yêu thích
   */
  const getFavoriteMovies = useCallback((): Movie[] => {
    return movies.filter(movie => movie.isFavorite);
  }, [movies]);

  /**
   * Lấy kết quả tìm kiếm
   */
  const getSearchResults = useCallback((): Movie[] => {
    if (!searchQuery.trim()) {
      return movies;
    }
    const lowerQuery = searchQuery.toLowerCase().trim();
    return movies.filter(movie =>
      movie.title.toLowerCase().includes(lowerQuery) ||
      movie.original_title.toLowerCase().includes(lowerQuery)
    );
  }, [movies, searchQuery]);

  /**
   * Setup: Load favorites và check network khi app start
   */
  useEffect(() => {
    // Load favorites từ storage
    loadFavorites();

    // Subscribe network state
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected ?? false);
    });

    return () => {
      unsubscribe();
    };
  }, [loadFavorites]);

  /**
   * Load movies khi app khởi động
   */
  useEffect(() => {
    loadMovies(false);
  }, []);

  /**
   * Re-merge movies với favorites khi favoriteIds thay đổi
   */
  useEffect(() => {
    setMovies(prevMovies =>
      prevMovies.map(movie => ({
        ...movie,
        isFavorite: favoriteIds.has(movie.id),
      }))
    );
  }, [favoriteIds]);

  const value: MovieContextValue = {
    movies,
    favoriteIds,
    isOnline,
    isLoading,
    error,
    lastSyncTime,
    searchQuery,
    toggleFavorite,
    loadMovies,
    setSearchQuery,
    getMovieById,
    getFavoriteMovies,
    getSearchResults,
  };

  return <MovieContext.Provider value={value}>{children}</MovieContext.Provider>;
}

/**
 * Hook để sử dụng MovieContext
 */
export function useMovies(): MovieContextValue {
  const context = useContext(MovieContext);
  if (!context) {
    throw new Error('useMovies phải được sử dụng trong MovieProvider');
  }
  return context;
}
